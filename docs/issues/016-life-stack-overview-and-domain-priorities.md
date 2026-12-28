# 016 — Life Stack overview, domain detail and interactive priorities

**Status:** Open · **Type:** Slice · **Journey:** J04 · **Effort:** 2.5 days · **Depends on:** #007

## Goal

The operator browses seven domains with live open counts, opens a domain, adds and toggles priorities and launches agent prompts.

## Dependencies

- [007 — Simulated agent chat with Recents sync](007-simulated-agent-chat-and-recents.md)
- Parent epic: [015 — Life Stack domains and Wife and Kids family workspaces](015-epic-life-stack-and-family.md)

## Requirements

- [L2-018](../specs/L2.md#l2-018-life-stack-seven-domain-overview-grid) — Life Stack Seven-Domain Overview Grid
- [L2-019](../specs/L2.md#l2-019-life-stack-domain-detail-view-and-interactive-priorities) — Life Stack Domain Detail View and Interactive Priorities
- [L2-032](../specs/L2.md#l2-032-input-validation-output-encoding-and-file-upload-hardening) — Input Validation, Output Encoding, and File Upload Hardening
- [L2-037](../specs/L2.md#l2-037-state-persistence-and-loading-empty-and-error-states) — State Persistence and Loading, Empty, and Error States

## Design

- [Magic Patterns file](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8) · [Design index](../designs.md) · [User journeys](../journeys.md)
- [Manage Life Stack domains design](../detailed-designs/life-stack/manage-life-stack-domains/README.md)
- [Life Stack mock](../mocks/pages/life-stack/default.html)
- [Life domain mock](../mocks/pages/life-domain/default.html)
- [Checkbox](../design-system/components/checkbox.html)
- [Breadcrumb](../design-system/components/breadcrumb.html)
- [AGENTS.md UI restraint](../../AGENTS.md)

## Acceptance tests (ATDD)

Write these first as failing tests tagged `// Traces to: L2-XXX` (xUnit for the API, Vitest for `@tutti/ui`, Playwright for end-to-end).

- [ ] Given Life Stack, then 7 domain cards render in order with open counts (L2-018 AC1).
- [ ] Given a task toggle, then the overview count updates (L2-018 AC2).
- [ ] Given Enter on a domain card, then its detail opens (L2-018 AC3).
- [ ] Given a new Photography item, then it prepends, persists and toast `Added task to Photography` shows; blank items are rejected (L2-019 AC1, AC2).
- [ ] Given a row click, then it toggles Forest-checked with strikethrough and the count decrements (L2-019 AC3).
- [ ] Given an Ask prompt, then Chat opens with the paired agent and a simulated reply (L2-019 AC4).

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
