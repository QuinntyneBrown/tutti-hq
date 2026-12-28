# 003 — Workspace API, Magic Patterns seed, ProblemDetails and audit log

**Status:** Open · **Type:** Slice · **Journey:** J01 · **Effort:** 2.5 days · **Depends on:** #002

## Goal

The .NET API is the system of record: on an empty store it seeds the canonical Magic Patterns dataset and serves the full workspace snapshot, with sanitized errors, correlation IDs and an append-only audit trail.

## Dependencies

- [002 — Scaffold .NET solution and Angular workspace with @tutti/ui library](002-scaffold-dotnet-and-angular-workspaces.md)
- Parent epic: [001 — Workspace foundation and shell](001-epic-workspace-foundation-and-shell.md)

## Requirements

- [L2-041](../specs/L2.md#l2-041-net-aspnet-core-web-api-backend-for-workspace-state) — .NET ASP.NET Core Web API Backend for Workspace State
- [L2-034](../specs/L2.md#l2-034-data-protection-transport-security-and-safe-error-handling) — Data Protection, Transport Security, and Safe Error Handling
- [L2-039](../specs/L2.md#l2-039-operational-observability-and-audit-logging) — Operational Observability and Audit Logging
- [L2-037](../specs/L2.md#l2-037-state-persistence-and-loading-empty-and-error-states) — State Persistence and Loading, Empty, and Error States

## Design

- [Magic Patterns file](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8) · [Design index](../designs.md) · [User journeys](../journeys.md)
- [Render workspace shell design](../detailed-designs/workspace-shell/render-workspace-shell/README.md)
- [AGENTS.md UI restraint](../../AGENTS.md)

## Acceptance tests (ATDD)

Write these first as failing tests tagged `// Traces to: L2-XXX` (xUnit for the API, Vitest for `@tutti/ui`, Playwright for end-to-end).

- [ ] Given a clean SQLite store, when `GET /api/workspace` is called, then it returns 3 dashboards (Daily HQ default), 7 domains, 3 family members, 8 agents, 5 conversations, 5 documents, 4 videos and 3 trusted folders (L2-041 AC1).
- [ ] Given an unhandled exception, when the API responds 500, then the body is RFC 7807 ProblemDetails with a correlation ID and no stack trace (L2-034 AC3).
- [ ] Given a non-development environment, when HTTPS is enabled, then HSTS `max-age>=31536000; includeSubDomains` is sent (L2-034 AC1).
- [ ] Given an audited mutation, when it completes, then an audit record with UTC timestamp, operator `Quinntyne Brown`, action, target, outcome and correlation ID is written (L2-039 AC1).

## Definition of done

Mark steps that do not apply as `N/A — <reason>`.

- [ ] 1. L1/L2 requirements added or updated
- [ ] 2. `docs/journeys.md` updated at start (target journey and current estimate)
- [ ] 3. Magic Patterns design confirmed (UI)
- [ ] 4. HTML mocks match the design (UI)
- [ ] 5. Shared Angular components library updated (UI, single source of truth)
- [ ] 6. Detailed design or notes updated
- [ ] 7. Automated tests written and passing
- [ ] 8. `docs/journeys.md` updated on completion (verified `Completion %` and updated `Estimate (days)`), requirement and issue statuses updated, pushed to `main`

## Notes

- **Architecture (non-negotiable):** .NET 10 ASP.NET Core Web API backend (`backend/`, SQLite via EF Core) + Angular multi-project workspace (`frontend/`) with the dedicated shared components library `projects/tutti-ui` (`@tutti/ui`) and the app `projects/tutti-hq-app`.
- **Single source of truth:** every design system primitive from `docs/design-system/` is implemented once in `@tutti/ui` and imported everywhere; never duplicate components, brand SVGs or tokens in feature views.
- **Scope:** only what is in Magic Patterns (`o23nt8cjBzPcRRCSzVuSa8`); no sign-in/login/auth; agent interactions are deterministic simulations from the .NET `SimulatedAgentEngine` (no LLM/provider keys).
- **UI restraint:** follow [AGENTS.md](../../AGENTS.md) — no meta labels, no filler copy, drag handles instead of steppers, quiet `...` menus.
- **Living journeys:** update [journeys.md](../journeys.md) `Completion %` and `Estimate (days)` on every change.

Seed data must match `docs/mocks` and the Magic Patterns `components/data.ts` content.
