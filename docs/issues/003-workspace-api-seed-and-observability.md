# 003 — Workspace API, Magic Patterns seed, ProblemDetails and audit log

**Status:** Completed · **Type:** Slice · **Journey:** J01 · **Effort:** 2.5 days · **Depends on:** #002

**Epic:** [001 — Workspace foundation and shell](001-epic-workspace-foundation-and-shell.md)

## Goal

Make the `.NET` ASP.NET Core Web API the durable SQLite/EF Core system of record: seed the canonical Magic Patterns dataset on first startup, serve the workspace snapshot directly without authentication, standardize RFC 7807 `ProblemDetails` error responses with correlation IDs, and record append-only audit logs.

## Dependencies

- [002 — Scaffold .NET solution and Angular workspace with @tutti/ui library](002-scaffold-dotnet-and-angular-workspaces.md)

## Requirements

- [L2-041](../specs/L2.md#l2-041-net-aspnet-core-web-api-backend-for-workspace-state) — .NET ASP.NET Core Web API Backend for Workspace State
- [L2-034](../specs/L2.md#l2-034-data-protection-transport-security-and-safe-error-handling) — Data Protection, Transport Security, and Safe Error Handling
- [L2-037](../specs/L2.md#l2-037-state-persistence-and-loading-empty-and-error-states) — State Persistence and Loading, Empty, and Error States
- [L2-039](../specs/L2.md#l2-039-operational-observability-and-audit-logging) — Operational Observability and Audit Logging
- [L2-043](../specs/L2.md#l2-043-strict-magic-patterns-mvp-scope-and-direct-operator-entry) — Strict Magic Patterns MVP Scope and Direct Operator Entry

## Design

- **Magic Patterns:** [Tutti HQ Dashboard](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=mnzP8htErNoFPXX9Kikn6J) · [Design index](../designs.md) · [User journeys](../journeys.md)
- **Detailed design:** [Detailed designs overview](../detailed-designs/README.md) · [Render workspace shell](../detailed-designs/workspace-shell/render-workspace-shell/README.md)
- **Seed parity reference:** [HTML mocks index](../mocks/index.html) (`components/data.ts` canonical seed values)
- **UI restraint:** [AGENTS.md](../../AGENTS.md) — backend returns clean data fields without instructional helper copy or synthetic meta labels.

## Acceptance tests (ATDD)

Write these first as failing tests tagged `// Traces to: L2-XXX` (xUnit + `WebApplicationFactory<Program>` against isolated SQLite databases).

- [x] Given a clean SQLite store, when `GET /api/workspace` is called without credentials, then HTTP `200 OK` returns `3` dashboards (`Daily HQ` default, `Consulting Command`, `Photo Side Hustle`), `7` Life Stack domains, `3` Wife and Kids family members (`Vanessa Brown`, `Olivia Brown`, `Makayla Brown`), `8` specialist agents, `5` recent conversations, `5` documents, `4` videos, and `3` trusted folders (`L2-041` AC1, AC3).
- [x] Given an unhandled backend exception, when the API responds HTTP `500 Internal Server Error`, then the body is RFC 7807 `ProblemDetails` JSON containing a correlation ID and generic message with zero stack traces, SQL internals, or server paths (`L2-034` AC3).
- [x] Given a non-development environment with HTTPS enabled, when a request completes, then HSTS `max-age>=31536000; includeSubDomains` is present (`L2-034` AC1).
- [x] Given an audited workspace mutation completes, when inspected, then an append-only audit record is written with UTC ISO-8601 timestamp, operator `"Quinntyne Brown"`, action type, target resource ID, outcome, and correlation ID (`L2-039` AC1).
- [x] Given `/healthz` is polled against a healthy SQLite store, when called, then HTTP `200 OK` responds within `<= 200ms` without leaking configuration (`L2-039` AC3).

## Definition of done

Mark steps that do not apply as `N/A — <reason>`.

- [x] 1. L1/L2 requirements added or updated
- [x] 2. `docs/journeys.md` updated at start (target journey `J01` and current estimate)
- [x] 3. Magic Patterns design confirmed (`N/A — backend API and seed data; verified against Magic Patterns data.ts`)
- [x] 4. HTML mocks match the design (`N/A — backend API; seed values match docs/mocks/`)
- [x] 5. Shared Angular components library updated (`N/A — backend slice; typed DTO models consumed by #005`)
- [x] 6. Detailed design or notes updated
- [x] 7. Automated tests written and passing (`dotnet test backend`: 63/63 passed; `npm test`: 4/4 passed)
- [x] 8. `docs/journeys.md` updated on completion (verified `Completion %` and updated `Estimate (days)`), requirement and issue statuses updated, pushed to `main`

## Notes

- **Architecture (non-negotiable):** `.NET` ASP.NET Core Web API (`backend/`, SQLite via EF Core, `TuttiHqDbContext`, `GlobalExceptionMiddleware`, structured JSON logging).
- **Seed fidelity:** Seed exact Magic Patterns names, dates, badges, agent initials (`LM`, `NR`, `PN`, `VR`, `ML`), family tints (`#B84A39`, `#3D5A6C`, `#1E7A56`), and trusted folders (`C:\projects\tutti-hq`, `C:\consulting\northstar-api`, `C:\photos\2026-chen-family`).
- **Scope:** Zero authentication/sign-in endpoints or `401` gates; deterministic simulated agent backend only.
- **Living journeys:** Update [journeys.md](../journeys.md) `Completion %` and `Estimate (days)` on every change.
