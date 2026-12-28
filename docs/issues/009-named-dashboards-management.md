# 009 — Named dashboards: switch, create, rename, delete, set default

**Status:** Open · **Type:** Slice · **Journey:** J07 · **Effort:** 2 days · **Depends on:** #005

## Goal

The operator switches between named dashboards and creates, renames, deletes and sets the default one, always keeping at least one.

## Dependencies

- [005 — Workspace shell: top bar, navigation rail, Recents, toasts and state frame](005-workspace-shell-nav-recents-and-toasts.md)
- Parent epic: [008 — Named dashboards, 12-column grid and operational cards](008-epic-named-dashboards-and-grid.md)

## Requirements

- [L2-008](../specs/L2.md#l2-008-named-dashboards-switcher-and-default-dashboard-selection) — Named Dashboards Switcher and Default Dashboard Selection
- [L2-009](../specs/L2.md#l2-009-creating-named-dashboards) — Creating Named Dashboards
- [L2-010](../specs/L2.md#l2-010-renaming-and-deleting-named-dashboards) — Renaming and Deleting Named Dashboards
- [L2-032](../specs/L2.md#l2-032-input-validation-output-encoding-and-file-upload-hardening) — Input Validation, Output Encoding, and File Upload Hardening

## Design

- [Magic Patterns file](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8) · [Design index](../designs.md) · [User journeys](../journeys.md)
- [Manage named dashboards design](../detailed-designs/dashboards/manage-named-dashboards/README.md)
- [Dashboard menu mocks](../mocks/dialogs/dashboard-menu/default.html)
- [Tabs](../design-system/components/tabs.html)
- [Menu](../design-system/components/menu.html)
- [AGENTS.md UI restraint](../../AGENTS.md)

## Acceptance tests (ATDD)

Write these first as failing tests tagged `// Traces to: L2-XXX` (xUnit for the API, Vitest for `@tutti/ui`, Playwright for end-to-end).

- [ ] Given seeded dashboards, then Daily HQ shows the Signal star and is selected (L2-008 AC1).
- [ ] Given Consulting Command and `Set as default`, then the star moves, persists and toast `Default dashboard set to "Consulting Command"` shows (L2-008 AC2).
- [ ] Given `+` and name `Q1 Planning`, then a tab with 3 starter cards appears, selected, in Edit mode, with toast (L2-009 AC1).
- [ ] Given an empty or >60-char name, then nothing is created and an inline error shows (L2-009 AC2, L2-010 AC2).
- [ ] Given Rename to `Executive HQ`, then tab and h1 update and persist (L2-010 AC1).
- [ ] Given delete of the active default, then the first remaining becomes active and default; with one dashboard, Delete is omitted (L2-010 AC3, AC4).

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
