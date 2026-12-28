# 011 — Direct drag-to-reorder and drag-to-resize cards

**Status:** Completed · **Type:** Slice · **Journey:** J08 · **Effort:** 1.5 days · **Depends on:** #010

**Epic:** [008 — Named dashboards, 12-column grid and operational cards](008-epic-named-dashboards-and-grid.md)

## Goal

In Edit mode, the operator directly drags cards via their grip handle to reorder and drags each card's right-edge resize handle horizontally across 12-column increments clamped to `[3, 12]`, maintaining smooth `>= 60fps` interaction and persisting layout updates to the `.NET` backend.

## Dependencies

- [010 — Live/Edit 12-column grid, FAB card templates and card overflow menu](010-dashboard-live-edit-grid-fab-and-card-menu.md)

## Requirements

- [L2-014](../specs/L2.md#l2-014-direct-drag-to-reorder-and-drag-to-resize-dashboard-cards) — Direct Drag-to-Reorder and Drag-to-Resize Dashboard Cards
- [L2-035](../specs/L2.md#l2-035-page-load-interaction-latency-and-frame-rate-budgets) — Page Load, Interaction Latency, and Frame-Rate Budgets
- [L2-003](../specs/L2.md#l2-003-ui-and-design-restraint-compliance) — UI and Design Restraint Compliance
- [L2-038](../specs/L2.md#l2-038-wcag-22-aa-accessibility-in-light-and-dark-themes) — WCAG 2.2 AA Accessibility in Light and Dark Themes

## Design

- **Magic Patterns:** [Tutti HQ Dashboard](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=mnzP8htErNoFPXX9Kikn6J) · [Design index](../designs.md) · [User journeys](../journeys.md)
- **Detailed design:** [Author dashboard grid](../detailed-designs/dashboards/author-dashboard-grid/README.md)
- **HTML mocks:** [Dashboard edit](../mocks/pages/dashboard/edit.html)
- **Design system tokens:** [tokens.css](../design-system/tokens/tokens.css) · [tokens.json](../design-system/tokens/tokens.json) (`--color-accent`, `--color-focus-ring`, `--duration-fast`, `--ease-standard`, `--layout-breakpoint-lg`)
- **Library components imported from `@tutti/ui`:** [Card](../design-system/components/card.html) · [Layout primitives](../design-system/components/layout-primitives.html) · [Tooltip](../design-system/components/tooltip.html) · [Toast](../design-system/components/toast.html)
- **Patterns & foundations:** [Layout](../design-system/foundations/layout.html) · [Motion](../design-system/foundations/motion.html) · [Accessibility](../design-system/foundations/accessibility.html)
- **UI restraint:** [AGENTS.md](../../AGENTS.md) — direct drag grip handle and right-edge resize handle ONLY; ZERO arrow, `+`, or `-` stepper buttons; ZERO floating column-number badges while resizing.

## Acceptance tests (ATDD)

Write these first as failing tests tagged `// Traces to: L2-XXX` (xUnit for the API, Vitest for `@tutti/ui`, Playwright for end-to-end).

- [x] Given Edit mode on a dashboard with `>= 2` cards, when Card A is dragged onto Card B and dropped, then Card A moves to Card B's position with Signal ring feedback and the new order persists across reload (`L2-014` AC1).
- [x] Given Edit mode at `>=992px`, when a card's right-edge resize handle (`role="separator"`, `aria-orientation="vertical"`, `aria-label="Resize <card title>"`) is dragged horizontally, then `colSpan` snaps in integer steps clamped strictly to `[3, 12]` and persists on pointer release (`L2-014` AC2, `L2-038` AC2).
- [x] Given a card is in inline title-edit mode, when the operator interacts with the input, then card dragging is disabled so text selection works normally (`L2-014` AC3).
- [x] Given a continuous resize drag across columns `3..12`, when frame timings are profiled, then updates maintain `>= 60fps` (`<= 16.7ms` frame time) without layout thrashing (`L2-035` AC3).
- [x] Given keyboard focus on the resize separator, when Left/Right Arrow keys are pressed, then `colSpan` adjusts in `[3, 12]` and persists (`L2-038` AC2).

## Definition of done

Mark steps that do not apply as `N/A — <reason>`.

- [x] 1. L1/L2 requirements added or updated
- [x] 2. `docs/journeys.md` updated at start (target journey `J08` and current estimate)
- [x] 3. Magic Patterns design confirmed (UI)
- [x] 4. HTML mocks match the design (UI)
- [x] 5. Shared Angular components library (`@tutti/ui`) updated/consumed for card drag/resize handles (single source of truth; zero duplication in `tutti-hq-app`)
- [x] 6. Detailed design or notes updated
- [x] 7. Automated tests written and passing
- [x] 8. `docs/journeys.md` updated on completion (verified `Completion %` and updated `Estimate (days)`), requirement and issue statuses updated, pushed to `main`

## Notes

- **Architecture (non-negotiable):** `.NET` ASP.NET Core Web API (`backend/`) + Angular multi-project workspace (`frontend/`: `@tutti/ui` library + `tutti-hq-app`).
- **Scope:** Strictly Magic Patterns (`o23nt8cjBzPcRRCSzVuSa8`); zero sign-in/login/auth; deterministic simulated agents only.
- **Living journeys:** Update [journeys.md](../journeys.md) `Completion %` and `Estimate (days)` on every change.
