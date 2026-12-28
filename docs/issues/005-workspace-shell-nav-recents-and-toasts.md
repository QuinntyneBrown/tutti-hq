# 005 — Workspace shell: top bar, navigation rail, Recents, toasts and state frame

**Status:** Open · **Type:** Slice · **Journey:** J01 · **Effort:** 3 days · **Depends on:** #003, #004

## Goal

The operator lands on `/` as QB in a sticky top bar + 7-section rail (Life Stack and Wife and Kids expanded), collapsible Recents, bottom-center toasts and accessible loading/empty/error frames, at every breakpoint.

## Dependencies

- [003 — Workspace API, Magic Patterns seed, ProblemDetails and audit log](003-workspace-api-seed-and-observability.md)
- [004 — @tutti/ui tokens, brand vector components and theme service](004-tutti-ui-tokens-brand-and-theme.md)
- Parent epic: [001 — Workspace foundation and shell](001-epic-workspace-foundation-and-shell.md)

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

- [Magic Patterns file](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8) · [Design index](../designs.md) · [User journeys](../journeys.md)
- [Top bar](../design-system/components/top-bar.html)
- [Sidebar navigation](../design-system/components/sidebar-navigation.html)
- [Toast](../design-system/components/toast.html)
- [Skip link](../design-system/components/skip-link.html)
- [Empty state](../design-system/components/empty-state.html)
- [Navigation pattern](../design-system/patterns/navigation-and-page-structure.html)
- [Toast mocks](../mocks/notifications/hq-toast/stacked.html)
- [AGENTS.md UI restraint](../../AGENTS.md)

## Acceptance tests (ATDD)

Write these first as failing tests tagged `// Traces to: L2-XXX` (xUnit for the API, Vitest for `@tutti/ui`, Playwright for end-to-end).

- [ ] Given `/`, when the app initializes, then Dashboard/Daily HQ renders with avatar `QB` (label `Quinntyne Brown`) and no login redirect (L2-043 AC1, L2-004 AC2).
- [ ] Given desktop, when the rail renders, then 7 sections appear in order with Dashboard active and Life Stack and Wife and Kids expanded (L2-005 AC1).
- [ ] Given the Life Stack chevron is activated, then domains collapse and its label becomes `Expand Life Stack` (L2-005 AC2).
- [ ] Given the Recents toggle is clicked, then rows hide and the header stays (L2-006 AC3).
- [ ] Given two confirmations within 3200ms, then the timer resets and danger toasts use `role="alert"` (L2-007).
- [ ] Given 390px viewport, then the rail is an off-canvas drawer that closes on link selection and there is no horizontal overflow (L2-030 AC1).
- [ ] Given the API fails, when a view loads, then an error frame with a working `Retry` renders (L2-037 AC2).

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
