# 017 — Wife and Kids nested family member workspaces

**Status:** Open · **Type:** Slice · **Journey:** J05 · **Effort:** 2 days · **Depends on:** #016

## Goal

Vanessa, Olivia (10) and Makayla (6) are reachable from the rail, quick-jump chips and member cards, each with their own priorities and Clara prompts.

## Dependencies

- [016 — Life Stack overview, domain detail and interactive priorities](016-life-stack-overview-and-domain-priorities.md)
- Parent epic: [015 — Life Stack domains and Wife and Kids family workspaces](015-epic-life-stack-and-family.md)

## Requirements

- [L2-020](../specs/L2.md#l2-020-nested-family-members-navigation-under-wife-and-kids) — Nested Family Members Navigation under Wife and Kids
- [L2-021](../specs/L2.md#l2-021-individual-family-member-workspace) — Individual Family Member Workspace
- [L2-037](../specs/L2.md#l2-037-state-persistence-and-loading-empty-and-error-states) — State Persistence and Loading, Empty, and Error States
- [L2-038](../specs/L2.md#l2-038-wcag-22-aa-accessibility-in-light-and-dark-themes) — WCAG 2.2 AA Accessibility in Light and Dark Themes

## Design

- [Magic Patterns file](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8) · [Design index](../designs.md) · [User journeys](../journeys.md)
- [Manage family member workspaces design](../detailed-designs/life-stack/manage-family-member-workspaces/README.md)
- [Wife and Kids mock](../mocks/pages/wife-and-kids/default.html)
- [Family member mock](../mocks/pages/family-member/default.html)
- [Avatar](../design-system/components/avatar.html)
- [Chip](../design-system/components/chip.html)
- [AGENTS.md UI restraint](../../AGENTS.md)

## Acceptance tests (ATDD)

Write these first as failing tests tagged `// Traces to: L2-XXX` (xUnit for the API, Vitest for `@tutti/ui`, Playwright for end-to-end).

- [ ] Given expanded rail, then the 3 members appear indented with Wife/10/6 indicators (L2-020 AC1).
- [ ] Given the `Olivia 10` chip, then Olivia's workspace opens and there are no nested interactive controls (L2-020 AC2).
- [ ] Given Wife and Kids, then 3 member cards with initials, role, highlight and open counts render (L2-020 AC3).
- [ ] Given Makayla, then breadcrumb, h1, subtitle and rail highlight are correct (L2-021 AC1).
- [ ] Given a priority added for Olivia, then it persists across reload (L2-037 AC1, L2-021 AC2).
- [ ] Given Chat with Clara, then Chat opens with Clara and a member prompt (L2-021 AC3).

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
