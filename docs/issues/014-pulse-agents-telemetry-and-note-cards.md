# 014 — Life Stack pulse, Agents, Telemetry and Note cards

**Status:** Open · **Type:** Slice · **Journey:** J09 · **Effort:** 1 day · **Depends on:** #010

## Goal

Summary cards navigate to domains and agent chats, show telemetry in mono numerals and keep editable notes.

## Dependencies

- [010 — Live/Edit 12-column grid, FAB card templates and card overflow menu](010-dashboard-live-edit-grid-fab-and-card-menu.md)
- Parent epic: [008 — Named dashboards, 12-column grid and operational cards](008-epic-named-dashboards-and-grid.md)

## Requirements

- [L2-017](../specs/L2.md#l2-017-scheduled-work-life-stack-pulse-agents-telemetry-and-note-cards) — Scheduled Work, Life Stack Pulse, Agents, Telemetry, and Note Cards

## Design

- [Magic Patterns file](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8) · [Design index](../designs.md) · [User journeys](../journeys.md)
- [Operate dashboard widgets design](../detailed-designs/dashboards/operate-dashboard-widgets/README.md)
- [Dashboard mock](../mocks/pages/dashboard/default.html)
- [AGENTS.md UI restraint](../../AGENTS.md)

## Acceptance tests (ATDD)

Write these first as failing tests tagged `// Traces to: L2-XXX` (xUnit for the API, Vitest for `@tutti/ui`, Playwright for end-to-end).

- [ ] Given the Wife and Kids pulse tile, then Life Stack opens with that domain selected and no member (L2-017 AC2).
- [ ] Given an Agents tile, then Chat opens with that agent (L2-017 AC3).
- [ ] Given Telemetry, then 32.5 hrs / 3 shoots / 34.2% render in mono tabular numerals (L2-017 AC4).
- [ ] Given a Note body edit, then it persists across reload (L2-013 AC2).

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
