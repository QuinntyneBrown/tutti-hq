# 004 — @tutti/ui tokens, brand vector components and theme service

**Status:** Open · **Type:** Slice · **Journey:** J01 · **Effort:** 2 days · **Depends on:** #002

## Goal

The shared library ships Paper/Night design tokens, the five brand SVG components and a theme service so every surface switches themes without flashing.

## Dependencies

- [002 — Scaffold .NET solution and Angular workspace with @tutti/ui library](002-scaffold-dotnet-and-angular-workspaces.md)
- Parent epic: [001 — Workspace foundation and shell](001-epic-workspace-foundation-and-shell.md)

## Requirements

- [L2-001](../specs/L2.md#l2-001-brand-mark-wordmark-lockups-and-app-icons) — Brand Mark, Wordmark, Lockups, and App Icons
- [L2-002](../specs/L2.md#l2-002-light-and-dark-workspace-theme-tokens-and-typography) — Light and Dark Workspace Theme Tokens and Typography
- [L2-042](../specs/L2.md#l2-042-angular-multi-project-workspace-and-dedicated-shared-components-library) — Angular Multi-Project Workspace and Dedicated Shared Components Library

## Design

- [Magic Patterns file](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8) · [Design index](../designs.md) · [User journeys](../journeys.md)
- [Brand mark](../design-system/components/brand-mark.html)
- [Color foundation](../design-system/foundations/color.html)
- [Theming foundation](../design-system/foundations/theming.html)
- [Typography foundation](../design-system/foundations/typography.html)
- [AGENTS.md UI restraint](../../AGENTS.md)

## Acceptance tests (ATDD)

Write these first as failing tests tagged `// Traces to: L2-XXX` (xUnit for the API, Vitest for `@tutti/ui`, Playwright for end-to-end).

- [ ] Given light mode, when the lockup renders, then it exposes `role="img"` and label `tutti hq` with ink `#16151A` and Signal `#E8432A` (L2-001 AC1).
- [ ] Given dark mode, when the lockup renders, then strokes use `#F6F3EE` (L2-001 AC2).
- [ ] Given the mark at 16/24/32/64px, then chamber, pin and core are all rendered (L2-001 AC3).
- [ ] Given the operator selects dark mode, when the app reloads, then `data-theme="dark"` is applied before first paint (L2-002 AC2).
- [ ] Given numeric metadata, then it uses `JetBrains Mono` with tabular numerals (L2-002 AC3).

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

Tokens come from `docs/design-system/tokens/tokens.css`; components CSS from `docs/design-system/assets/components.css`.
