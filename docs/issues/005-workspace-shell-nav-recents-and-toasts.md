# 005 — Workspace shell: top bar, navigation rail, Recents, toasts and state frame

**Status:** Completed · **Type:** Slice · **Journey:** J01 · **Effort:** 3 days · **Depends on:** #003, #004

**Epic:** [001 — Workspace foundation and shell](001-epic-workspace-foundation-and-shell.md)

## Goal

Build the remaining `@tutti/ui` navigation, feedback, and data-display primitives and compose the persistent Tutti HQ workspace shell in `tutti-hq-app` so the operator lands directly at `/` as `QB` (`Quinntyne Brown`) with the sticky top bar, 7-section left rail (Life Stack and Wife and Kids expanded), collapsible Recents, bottom-center toasts, and accessible loading/empty/error state frames across XS–XL breakpoints.

## Dependencies

- [003 — Workspace API, Magic Patterns seed, ProblemDetails and audit log](003-workspace-api-seed-and-observability.md)
- [004 — @tutti/ui tokens, brand vectors, theme service and core primitives](004-tutti-ui-tokens-brand-and-theme.md)

## Requirements

- [L2-003](../specs/L2.md#l2-003-ui-and-design-restraint-compliance) — UI and Design Restraint Compliance
- [L2-004](../specs/L2.md#l2-004-persistent-top-bar-and-operator-identity) — Persistent Top Bar and Operator Identity
- [L2-005](../specs/L2.md#l2-005-left-navigation-rail-hierarchy-and-active-state) — Left Navigation Rail Hierarchy and Active State
- [L2-006](../specs/L2.md#l2-006-collapsible-recents-conversations-list) — Collapsible Recents Conversations List
- [L2-007](../specs/L2.md#l2-007-calm-workspace-toast-notifications) — Calm Workspace Toast Notifications
- [L2-030](../specs/L2.md#l2-030-viewport-adaptation-across-xs-sm-md-lg-and-xl-breakpoints) — Viewport Adaptation Across XS, SM, MD, LG, and XL Breakpoints
- [L2-037](../specs/L2.md#l2-037-state-persistence-and-loading-empty-and-error-states) — State Persistence and Loading, Empty, and Error States
- [L2-038](../specs/L2.md#l2-038-wcag-22-aa-accessibility-in-light-and-dark-themes) — WCAG 2.2 AA Accessibility in Light and Dark Themes
- [L2-043](../specs/L2.md#l2-043-strict-magic-patterns-mvp-scope-and-direct-operator-entry) — Strict Magic Patterns MVP Scope and Direct Operator Entry

## Design

- **Magic Patterns:** [Tutti HQ Dashboard](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=mnzP8htErNoFPXX9Kikn6J) · [Screen](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=tSpvsD7TMReURBYatEkqwU) · [Design index](../designs.md) · [User journeys](../journeys.md)
- **Detailed design:** [Render workspace shell](../detailed-designs/workspace-shell/render-workspace-shell/README.md)
- **HTML mocks:** [Dashboard default](../mocks/pages/dashboard/default.html) · [Dashboard loading](../mocks/pages/dashboard/loading.html) · [Dashboard error](../mocks/pages/dashboard/error.html) · [Toast info](../mocks/notifications/hq-toast/info.html) · [Toast success](../mocks/notifications/hq-toast/success.html) · [Toast warning](../mocks/notifications/hq-toast/warning.html) · [Toast danger](../mocks/notifications/hq-toast/danger.html) · [Toast stacked](../mocks/notifications/hq-toast/stacked.html)
- **Design system tokens:** [tokens.css](../design-system/tokens/tokens.css) · [tokens.json](../design-system/tokens/tokens.json) (`--layout-topbar-height`, `--layout-rail-width`, `--layout-breakpoint-lg`, `--z-topbar`, `--z-drawer`, `--z-toast`, `--color-toast-*-icon`)
- **Foundations:** [Responsive](../design-system/foundations/responsive.html) · [Accessibility](../design-system/foundations/accessibility.html) · [Layout](../design-system/foundations/layout.html)
- **Library components built in `@tutti/ui`:**
  - Navigation: [Top bar](../design-system/components/top-bar.html) · [Sidebar navigation](../design-system/components/sidebar-navigation.html) · [Skip link](../design-system/components/skip-link.html) · [Tabs](../design-system/components/tabs.html) · [Breadcrumb](../design-system/components/breadcrumb.html) · [Pagination](../design-system/components/pagination.html)
  - Feedback & state frame (`TuttiStateFrameComponent`): [Toast](../design-system/components/toast.html) · [Skeleton](../design-system/components/skeleton.html) · [Spinner](../design-system/components/spinner.html) · [Progress bar](../design-system/components/progress-bar.html) · [Empty state](../design-system/components/empty-state.html) · [Error page](../design-system/components/error-page.html)
  - Data display: [List](../design-system/components/list.html) · [Description list](../design-system/components/description-list.html) · [Table](../design-system/components/table.html)
- **Patterns:** [Navigation and page structure](../design-system/patterns/navigation-and-page-structure.html) · [Feedback and loading](../design-system/patterns/feedback-and-loading.html) · [Empty and error states](../design-system/patterns/empty-and-error-states.html) · [Notifications](../design-system/patterns/notifications.html) · [Dialogs and overlays](../design-system/patterns/dialogs-and-overlays.html) · [Data tables and lists](../design-system/patterns/data-tables-and-lists.html)
- **UI restraint:** [AGENTS.md](../../AGENTS.md) — icon-only Moon/Sun theme toggle, quiet nav hierarchy with single active destination highlight, zero extra sections beyond the 7 Magic Patterns destinations, zero nested interactive controls.

## Acceptance tests (ATDD)

Write these first as failing tests tagged `// Traces to: L2-XXX` (Vitest for `@tutti/ui`, Playwright for end-to-end).

- [x] Given `/`, when the app initializes, then `Dashboard` (`Daily HQ`) renders directly with `QB` avatar (`aria-label="Quinntyne Brown"`), sticky `56px` top bar, and zero login redirect (`L2-043` AC1, `L2-004` AC2, AC3).
- [x] Given the operator clicks `TuttiHqLockup` in the top bar from any section or nested family view, then navigation returns to `Dashboard` on the default dashboard and clears domain/member selection (`L2-004` AC1).
- [x] Given a desktop viewport (`>=992px`), when the rail renders, then all 7 sections (`Dashboard`, `Life Stack`, `Chat`, `Documents`, `Videos`, `Settings`, `Agents`) appear in order with `Dashboard` active and `Life Stack` + `Wife and Kids` expanded (`L2-005` AC1, AC3, `L2-043` AC3).
- [x] Given the `Life Stack` chevron is activated, then the 7 domains collapse and its `aria-label` updates to `"Expand Life Stack"` (`L2-005` AC2).
- [x] Given the `Recents` toggle is clicked, then conversation rows hide while the `Recents` header stays visible (`L2-006` AC3).
- [x] Given two routine confirmation toasts trigger within `3200ms`, then the dismiss timer resets (`role="status"`), concurrent toasts stack cleanly without overlap, and `danger` toasts expose `role="alert"` (`L2-007` AC1–AC3).
- [x] Given a `390px` viewport, then the rail operates as an off-canvas drawer that closes on link selection with `scrollWidth <= innerWidth` (`L2-030` AC1).
- [x] Given `GET /api/workspace` fails with HTTP `500`, when the shell loads, then `TuttiStateFrameComponent` renders an accessible error state with a working `Retry` button (`L2-037` AC2).

## Definition of done

Mark steps that do not apply as `N/A — <reason>`.

- [x] 1. L1/L2 requirements added or updated
- [x] 2. `docs/journeys.md` updated at start (target journey `J01` and current estimate)
- [x] 3. Magic Patterns design confirmed (UI)
- [x] 4. HTML mocks match the design (UI)
- [x] 5. Shared Angular components library (`projects/tutti-ui`) updated with all shell, navigation, feedback, and data-display primitives (single source of truth; zero duplication in `tutti-hq-app`)
- [x] 6. Detailed design or notes updated
- [x] 7. Automated tests written and passing
- [x] 8. `docs/journeys.md` updated on completion (verified `Completion %` and updated `Estimate (days)`), requirement and issue statuses updated, pushed to `main`

## Notes

- **Architecture (non-negotiable):** Shell primitives live in `projects/tutti-ui` (`@tutti/ui`); `projects/tutti-hq-app` wires `WorkspaceStore` to `.NET` `/api/workspace` and composes `@tutti/ui` shell components exclusively.
- **State resilience:** `WorkspaceStore` implements optimistic mutation snapshots and rollback with `danger` toast dispatch (`L2-037` AC3).
- **Scope:** Strictly Magic Patterns (`o23nt8cjBzPcRRCSzVuSa8`); zero sign-in/login/auth; deterministic simulated agents only.
- **Living journeys:** Update [journeys.md](../journeys.md) `Completion %` and `Estimate (days)` on every change.
