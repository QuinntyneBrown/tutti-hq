# 009 — Named dashboards: switch, create, rename, delete, set default

**Status:** Completed · **Type:** Slice · **Journey:** J07 · **Effort:** 2 days · **Depends on:** #005

**Epic:** [008 — Named dashboards, 12-column grid and operational cards](008-epic-named-dashboards-and-grid.md)

## Goal

The operator switches between named dashboards (`Daily HQ`, `Consulting Command`, `Photo Side Hustle`, and custom dashboards), designates any dashboard as default with the Signal star, creates new dashboards pre-populated with three starter cards, and renames or deletes dashboards while always preserving at least one.

## Dependencies

- [005 — Workspace shell: top bar, navigation rail, Recents, toasts and state frame](005-workspace-shell-nav-recents-and-toasts.md)

## Requirements

- [L2-008](../specs/L2.md#l2-008-named-dashboards-switcher-and-default-dashboard-selection) — Named Dashboards Switcher and Default Dashboard Selection
- [L2-009](../specs/L2.md#l2-009-creating-named-dashboards) — Creating Named Dashboards
- [L2-010](../specs/L2.md#l2-010-renaming-and-deleting-named-dashboards) — Renaming and Deleting Named Dashboards
- [L2-032](../specs/L2.md#l2-032-input-validation-output-encoding-and-file-upload-hardening) — Input Validation, Output Encoding, and File Upload Hardening
- [L2-037](../specs/L2.md#l2-037-state-persistence-and-loading-empty-and-error-states) — State Persistence and Loading, Empty, and Error States

## Design

- **Magic Patterns:** [Tutti HQ Dashboard](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=mnzP8htErNoFPXX9Kikn6J) · [Design index](../designs.md) · [User journeys](../journeys.md)
- **Detailed design:** [Manage named dashboards](../detailed-designs/dashboards/manage-named-dashboards/README.md)
- **HTML mocks:** [Dashboard default](../mocks/pages/dashboard/default.html) · [Dashboard empty](../mocks/pages/dashboard/empty.html) · [Dashboard menu default](../mocks/dialogs/dashboard-menu/default.html) · [Dashboard menu busy](../mocks/dialogs/dashboard-menu/busy.html) · [Dashboard menu invalid](../mocks/dialogs/dashboard-menu/invalid.html) · [Dashboard menu confirm](../mocks/dialogs/dashboard-menu/confirm.html)
- **Design system tokens:** [tokens.css](../design-system/tokens/tokens.css) · [tokens.json](../design-system/tokens/tokens.json) (`--color-accent`, `--color-bg-surface`, `--color-bg-subtle`, `--color-border-strong`, `--color-danger-fg`)
- **Library components imported from `@tutti/ui`:** [Tabs](../design-system/components/tabs.html) · [Segmented control](../design-system/components/segmented-control.html) · [Menu](../design-system/components/menu.html) · [Dialog](../design-system/components/dialog.html) · [Text field](../design-system/components/text-field.html) · [Form field](../design-system/components/form-field.html) · [Inline message](../design-system/components/inline-message.html) · [Button](../design-system/components/button.html) · [Toast](../design-system/components/toast.html)
- **Patterns & foundations:** [Dialogs and overlays](../design-system/patterns/dialogs-and-overlays.html) · [Forms](../design-system/patterns/forms.html) · [Notifications](../design-system/patterns/notifications.html) · [Content](../design-system/foundations/content.html)
- **UI restraint:** [AGENTS.md](../../AGENTS.md) — tuck `Set as default`, `Rename`, and `Delete` inside the quiet `...` dashboard overflow menu; zero card-count pills or explanatory subtitles next to dashboard tabs.

## Acceptance tests (ATDD)

Write these first as failing tests tagged `// Traces to: L2-XXX` (xUnit for the API, Vitest for `@tutti/ui`, Playwright for end-to-end).

- [x] Given three seeded dashboards, when Dashboard renders, then `"Daily HQ"` displays the filled Signal star icon and is selected on initial load (`L2-008` AC1).
- [x] Given `"Consulting Command"` is selected and `"Set as default"` is chosen from `...`, then the Signal star moves, persists across reload via `.NET` API, and shows toast `"Default dashboard set to \"Consulting Command\""`; when already default, `"Default dashboard"` renders as a non-clickable indicator (`L2-008` AC2, AC3).
- [x] Given `+` is clicked and `"Q1 Planning"` is submitted, then `"Q1 Planning"` appears with 3 starter cards (`Ask Tutti Bot` span 12, `"Q1 Planning"` Note span 6, `Agents` span 6), becomes active in Edit mode, and shows toast `"Created dashboard \"Q1 Planning\""`; Escape/Cancel closes cleanly (`L2-009` AC1, AC3).
- [x] Given an empty, whitespace-only, or `> 60`-char name on create or rename, then submission is rejected with an inline validation error and HTTP `400` (`L2-009` AC2, `L2-010` AC2, `L2-032` AC3).
- [x] Given `"Rename"` updates the title to `"Executive HQ"`, then tab label and `<h1>` update immediately and persist (`L2-010` AC1).
- [x] Given deletion of the active default dashboard is confirmed when `>= 2` dashboards exist, then the first remaining dashboard becomes active and default and toast `"Deleted \"<name>\""` shows; with `1` dashboard remaining, `"Delete"` is omitted (`L2-010` AC3, AC4).
- [x] Given server deletion fails, then optimistic state rolls back and a `danger` toast (`role="alert"`) displays (`L2-037` AC3).

## Definition of done

Mark steps that do not apply as `N/A — <reason>`.

- [x] 1. L1/L2 requirements added or updated
- [x] 2. `docs/journeys.md` updated at start (target journey `J07` and current estimate)
- [x] 3. Magic Patterns design confirmed (UI)
- [x] 4. HTML mocks match the design (UI)
- [x] 5. Shared Angular components library (`@tutti/ui`) consumed exclusively (zero duplicated primitives in `tutti-hq-app`)
- [x] 6. Detailed design or notes updated
- [x] 7. Automated tests written and passing (`NamedDashboardsTests` xUnit 9/9, `dashboard.page.spec.ts` Vitest 7/7)
- [x] 8. `docs/journeys.md` updated on completion (verified `Completion %` and updated `Estimate (days)`), requirement and issue statuses updated, pushed to `main`

## Notes

- **Architecture (non-negotiable):** `.NET` ASP.NET Core Web API (`backend/`) + Angular multi-project workspace (`frontend/`: `@tutti/ui` library + `tutti-hq-app`).
- **Scope:** Strictly Magic Patterns (`o23nt8cjBzPcRRCSzVuSa8`); zero sign-in/login/auth; deterministic simulated agents only.
- **Living journeys:** Update [journeys.md](../journeys.md) `Completion %` and `Estimate (days)` on every change.
