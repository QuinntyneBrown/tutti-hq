# 011 — Direct drag-to-reorder and drag-to-resize cards

**Status:** Open · **Type:** Slice · **Journey:** J08 · **Effort:** 1.5 days · **Depends on:** #010

## Goal

In Edit mode the operator drags cards to reorder and drags the right edge to resize between 3 and 12 columns; layouts persist.

## Dependencies

- [010 — Live/Edit 12-column grid, FAB card templates and card overflow menu](010-dashboard-live-edit-grid-fab-and-card-menu.md)
- Parent epic: [008 — Named dashboards, 12-column grid and operational cards](008-epic-named-dashboards-and-grid.md)

## Requirements

- [L2-014](../specs/L2.md#l2-014-direct-drag-to-reorder-and-drag-to-resize-dashboard-cards) — Direct Drag-to-Reorder and Drag-to-Resize Dashboard Cards
- [L2-035](../specs/L2.md#l2-035-page-load-interaction-latency-and-frame-rate-budgets) — Page Load, Interaction Latency, and Frame-Rate Budgets
- [L2-003](../specs/L2.md#l2-003-ui-and-design-restraint-compliance) — UI and Design Restraint Compliance

## Design

- [Magic Patterns file](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8) · [Design index](../designs.md) · [User journeys](../journeys.md)
- [Author dashboard grid design](../detailed-designs/dashboards/author-dashboard-grid/README.md)
- [Dashboard edit mock](../mocks/pages/dashboard/edit.html)
- [AGENTS.md UI restraint](../../AGENTS.md)

## Acceptance tests (ATDD)

Write these first as failing tests tagged `// Traces to: L2-XXX` (xUnit for the API, Vitest for `@tutti/ui`, Playwright for end-to-end).

- [ ] Given Edit mode, when card A is dropped on card B, then A takes B's position and the order persists (L2-014 AC1).
- [ ] Given a resize drag, then colSpan updates in integer steps clamped to [3,12] and persists on release (L2-014 AC2).
- [ ] Given title editing, then the card is not draggable (L2-014 AC3).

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

Resize handle: `role="separator"`, `aria-orientation="vertical"`, `aria-label="Resize <title>"`. Keyboard arrows also adjust span.
