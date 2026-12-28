# 010 — Live/Edit 12-column grid, FAB card templates and card overflow menu

**Status:** Completed · **Type:** Slice · **Journey:** J08 · **Effort:** 2.5 days · **Depends on:** #009

**Epic:** [008 — Named dashboards, 12-column grid and operational cards](008-epic-named-dashboards-and-grid.md)

## Goal

The operator toggles `Live` and `Edit` modes on the 12-column desktop grid, adds any of the 8 card templates from the circular Signal FAB popover, edits card titles and note bodies inline, and deletes cards via each card's quiet `...` overflow menu.

## Dependencies

- [009 — Named dashboards: switch, create, rename, delete, set default](009-named-dashboards-management.md)

## Requirements

- [L2-011](../specs/L2.md#l2-011-dashboard-live-and-edit-modes-on-a-12-column-grid) — Dashboard Live and Edit Modes on a 12-Column Grid
- [L2-012](../specs/L2.md#l2-012-adding-cards-via-the-floating-action-button-menu) — Adding Cards via the Floating Action Button Menu
- [L2-013](../specs/L2.md#l2-013-card-overflow-actions-inline-editing-and-deletion) — Card Overflow Actions, Inline Editing, and Deletion
- [L2-003](../specs/L2.md#l2-003-ui-and-design-restraint-compliance) — UI and Design Restraint Compliance
- [L2-032](../specs/L2.md#l2-032-input-validation-output-encoding-and-file-upload-hardening) — Input Validation, Output Encoding, and File Upload Hardening

## Design

- **Magic Patterns:** [Tutti HQ Dashboard](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=mnzP8htErNoFPXX9Kikn6J) · [Design index](../designs.md) · [User journeys](../journeys.md)
- **Detailed design:** [Author dashboard grid](../detailed-designs/dashboards/author-dashboard-grid/README.md)
- **HTML mocks:** [Dashboard default](../mocks/pages/dashboard/default.html) · [Dashboard edit](../mocks/pages/dashboard/edit.html) · [Add card default](../mocks/dialogs/add-card/default.html) · [Add card busy](../mocks/dialogs/add-card/busy.html) · [Card menu default](../mocks/dialogs/card-menu/default.html) · [Card menu busy](../mocks/dialogs/card-menu/busy.html) · [Card menu invalid](../mocks/dialogs/card-menu/invalid.html) · [Card menu confirm](../mocks/dialogs/card-menu/confirm.html)
- **Design system tokens:** [tokens.css](../design-system/tokens/tokens.css) · [tokens.json](../design-system/tokens/tokens.json) (`--layout-breakpoint-lg`, `--color-accent`, `--color-border-default`, `--color-border-strong`, `--shadow-2`, `--z-fab`, `--z-popover`)
- **Library components imported from `@tutti/ui`:** [Card](../design-system/components/card.html) · [Layout primitives](../design-system/components/layout-primitives.html) · [Segmented control](../design-system/components/segmented-control.html) · [Button](../design-system/components/button.html) · [Menu](../design-system/components/menu.html) · [Popover](../design-system/components/popover.html) · [Text field](../design-system/components/text-field.html) · [Textarea](../design-system/components/textarea.html) · [Inline message](../design-system/components/inline-message.html) · [Toast](../design-system/components/toast.html)
- **Patterns & foundations:** [Dialogs and overlays](../design-system/patterns/dialogs-and-overlays.html) · [Forms](../design-system/patterns/forms.html) · [Layout](../design-system/foundations/layout.html) · [Motion](../design-system/foundations/motion.html)
- **UI restraint:** [AGENTS.md](../../AGENTS.md) — **STRICT**: render 12 unnumbered guide columns in Edit mode with ZERO column numbers (`1..12`), ZERO `"12-col grid"` / card-count banners, ZERO mode helper sentences, and keep Live-mode card `...` triggers quiet (`opacity: 0` until hover, focus, or menu open).

## Acceptance tests (ATDD)

Write these first as failing tests tagged `// Traces to: L2-XXX` (xUnit for the API, Vitest for `@tutti/ui`, Playwright for end-to-end).

- [x] Given Live mode at `>=992px`, when viewing `Daily HQ`, then cards render at spans `12 / 7 / 5 / 7 / 5` with zero dashed borders, zero guides, and quiet (`opacity: 0`) `...` triggers at rest (`L2-011` AC1, `L2-003` AC3).
- [x] Given Edit mode at `>=992px`, then exactly 12 unnumbered guide columns, dashed card outlines, grip handles, resize handles, and visible `...` triggers render with zero column numbers or helper banners; switching back to Live closes open menus and inline editors (`L2-011` AC2, AC3, `L2-003` AC1, AC2).
- [x] Given the `56×56px` circular Signal FAB is clicked, then `+` rotates `45°`, `aria-expanded="true"`, and all 8 template `menuitem` buttons appear (`Ask Tutti Bot` 12, `Meetings` 6, `Approvals` 6, `Scheduled work` 6, `Life Stack` 6, `Agents` 6, `Telemetry` 12, `Note` 4); outside click or `Escape` closes it (`L2-012` AC1, AC3).
- [x] Given `"Note"` is selected in the FAB menu, then a 4-column `Note` card appends, persists via `.NET` API, closes the menu, and shows toast `"Added Note"` (`L2-012` AC2).
- [x] Given `...` > `"Edit"` on a card in Live mode, then Edit mode activates with a focused title input (`1–80` chars); clearing the title to empty rejects with inline error and preserves the previous title; `Enter`/`Escape` commits/exits (`L2-013` AC1–AC3, `L2-032` AC3).
- [x] Given `...` > `"Delete"`, then the card is removed, persists via `.NET` API, and displays toast `"Deleted <card title>"` (`L2-013` AC4).

## Definition of done

Mark steps that do not apply as `N/A — <reason>`.

- [x] 1. L1/L2 requirements added or updated
- [x] 2. `docs/journeys.md` updated at start (target journey `J08` and current estimate)
- [x] 3. Magic Patterns design confirmed (UI)
- [x] 4. HTML mocks match the design (UI)
- [x] 5. Shared Angular components library (`@tutti/ui`) consumed exclusively (zero duplicated primitives in `tutti-hq-app`)
- [x] 6. Detailed design or notes updated
- [x] 7. Automated tests written and passing
- [x] 8. `docs/journeys.md` updated on completion (verified `Completion %` and updated `Estimate (days)`), requirement and issue statuses updated, pushed to `main`

## Notes

- **Architecture (non-negotiable):** `.NET` ASP.NET Core Web API (`backend/`) + Angular multi-project workspace (`frontend/`: `@tutti/ui` library + `tutti-hq-app`).
- **Scope:** Strictly Magic Patterns (`o23nt8cjBzPcRRCSzVuSa8`); zero sign-in/login/auth; deterministic simulated agents only.
- **Living journeys:** Update [journeys.md](../journeys.md) `Completion %` and `Estimate (days)` on every change.
