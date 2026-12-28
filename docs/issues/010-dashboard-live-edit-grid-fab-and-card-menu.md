# 010 — Live/Edit 12-column grid, FAB card templates and card overflow menu

**Status:** Open · **Type:** Slice · **Journey:** J08 · **Effort:** 2.5 days · **Depends on:** #009

## Goal

The operator toggles Live/Edit, adds any of 8 card templates from the Signal FAB, and edits or deletes cards from a quiet `...` menu.

## Dependencies

- [009 — Named dashboards: switch, create, rename, delete, set default](009-named-dashboards-management.md)
- Parent epic: [008 — Named dashboards, 12-column grid and operational cards](008-epic-named-dashboards-and-grid.md)

## Requirements

- [L2-011](../specs/L2.md#l2-011-dashboard-live-and-edit-modes-on-a-12-column-grid) — Dashboard Live and Edit Modes on a 12-Column Grid
- [L2-012](../specs/L2.md#l2-012-adding-cards-via-the-floating-action-button-menu) — Adding Cards via the Floating Action Button Menu
- [L2-013](../specs/L2.md#l2-013-card-overflow-actions-inline-editing-and-deletion) — Card Overflow Actions, Inline Editing, and Deletion
- [L2-003](../specs/L2.md#l2-003-ui-and-design-restraint-compliance) — UI and Design Restraint Compliance

## Design

- [Magic Patterns file](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8) · [Design index](../designs.md) · [User journeys](../journeys.md)
- [Author dashboard grid design](../detailed-designs/dashboards/author-dashboard-grid/README.md)
- [Dashboard edit mock](../mocks/pages/dashboard/edit.html)
- [Add card mock](../mocks/dialogs/add-card/default.html)
- [Card menu mock](../mocks/dialogs/card-menu/default.html)
- [Card](../design-system/components/card.html)
- [Segmented control](../design-system/components/segmented-control.html)
- [AGENTS.md UI restraint](../../AGENTS.md)

## Acceptance tests (ATDD)

Write these first as failing tests tagged `// Traces to: L2-XXX` (xUnit for the API, Vitest for `@tutti/ui`, Playwright for end-to-end).

- [ ] Given Live mode >=992px, then Daily HQ cards render at spans 12/7/5/7/5 without guides or handles (L2-011 AC1).
- [ ] Given Edit mode, then 12 unnumbered guides, dashed borders, grip and resize handles appear (L2-011 AC2, L2-003 AC1).
- [ ] Given the FAB is clicked, then `aria-expanded=true` and 8 menuitems show; Escape closes it (L2-012 AC1, AC3).
- [ ] Given `Note` is chosen, then a 4-col Note card is appended, persists and toast `Added Note` shows (L2-012 AC2).
- [ ] Given `...` > Edit in Live mode, then Edit mode activates with a focused title input; empty titles are rejected (L2-013 AC1, AC3).
- [ ] Given `...` > Delete, then the card is removed and toast `Deleted <title>` shows (L2-013 AC4).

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
