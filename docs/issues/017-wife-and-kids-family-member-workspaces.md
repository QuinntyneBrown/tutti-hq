# 017 — Wife and Kids nested family member workspaces

**Status:** Completed · **Type:** Slice · **Journey:** J05 · **Effort:** 2 days · **Depends on:** #016

**Epic:** [015 — Life Stack domains and Wife and Kids family workspaces](015-epic-life-stack-and-family.md)

## Goal

Expose **Vanessa Brown** (`Wife`), **Olivia Brown** (`Daughter · 10 years old`), and **Makayla Brown** (`Daughter · 6 years old`) as first-class nested workspaces beneath `Life Stack > Wife and Kids` across all three entry points (left rail tree, accessible non-nested overview quick-jump chips, and Wife and Kids 3-column member cards) with per-member highlights, milestones, persistent priorities, and `Clara` prompts.

## Dependencies

- [016 — Life Stack overview, domain detail and interactive priorities](016-life-stack-overview-and-domain-priorities.md)

## Requirements

- [L2-020](../specs/L2.md#l2-020-nested-family-members-navigation-under-wife-and-kids) — Nested Family Members Navigation under Wife and Kids
- [L2-021](../specs/L2.md#l2-021-individual-family-member-workspace) — Individual Family Member Workspace
- [L2-037](../specs/L2.md#l2-037-state-persistence-and-loading-empty-and-error-states) — State Persistence and Loading, Empty, and Error States
- [L2-038](../specs/L2.md#l2-038-wcag-22-aa-accessibility-in-light-and-dark-themes) — WCAG 2.2 AA Accessibility in Light and Dark Themes

## Design

- **Magic Patterns:** [Tutti HQ Dashboard](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=mnzP8htErNoFPXX9Kikn6J) · [Design index](../designs.md) · [User journeys](../journeys.md)
- **Detailed design:** [Manage family member workspaces](../detailed-designs/life-stack/manage-family-member-workspaces/README.md)
- **HTML mocks:** [Wife and Kids default](../mocks/pages/wife-and-kids/default.html) · [Wife and Kids loading](../mocks/pages/wife-and-kids/loading.html) · [Wife and Kids empty](../mocks/pages/wife-and-kids/empty.html) · [Wife and Kids error](../mocks/pages/wife-and-kids/error.html) · [Vanessa Brown](../mocks/pages/family-member/default.html) · [Olivia Brown](../mocks/pages/family-member/olivia.html) · [Makayla Brown](../mocks/pages/family-member/makayla.html) · [Family member loading](../mocks/pages/family-member/loading.html) · [Family member empty](../mocks/pages/family-member/empty.html) · [Family member error](../mocks/pages/family-member/error.html)
- **Design system tokens:** [tokens.css](../design-system/tokens/tokens.css) · [tokens.json](../design-system/tokens/tokens.json) (`--color-member-vanessa`, `--color-member-olivia`, `--color-member-makayla`, `--color-agent-clara`, `--z-raised`)
- **Library components imported from `@tutti/ui`:** [Sidebar navigation](../design-system/components/sidebar-navigation.html) · [Card](../design-system/components/card.html) · [Avatar](../design-system/components/avatar.html) · [Chip](../design-system/components/chip.html) · [Breadcrumb](../design-system/components/breadcrumb.html) · [Checkbox](../design-system/components/checkbox.html) · [List](../design-system/components/list.html) · [Text field](../design-system/components/text-field.html) · [Button](../design-system/components/button.html) · [Toast](../design-system/components/toast.html)
- **Patterns & foundations:** [Navigation and page structure](../design-system/patterns/navigation-and-page-structure.html) · [Accessibility](../design-system/foundations/accessibility.html) · [Color](../design-system/foundations/color.html)
- **UI restraint:** [AGENTS.md](../../AGENTS.md) — **STRICT**: quick-jump family chips (`Vanessa`, `Olivia 10`, `Makayla 6`) on the `Wife and Kids` overview card MUST use sibling overlay-link structure (ZERO `<button>` inside `<button>` / `role="button"`); single non-wrapping lines in the left rail.

## Acceptance tests (ATDD)

Write these first as failing tests tagged `// Traces to: L2-XXX` (xUnit for the API, Vitest for `@tutti/ui`, Playwright for end-to-end).

- [x] Given `Life Stack` and `Wife and Kids` are expanded in the left rail, then `Vanessa Brown` (`Wife`), `Olivia Brown` (`10`), and `Makayla Brown` (`6`) render indented beneath `Wife and Kids` on single non-wrapping lines (`L2-020` AC1).
- [x] Given the `Life Stack` overview, when the `"Olivia 10"` quick-jump chip is clicked, then `Life Stack > Wife and Kids > Olivia Brown` opens directly and DOM inspection confirms zero nested interactive controls (`L2-020` AC2, `L2-038` AC3).
- [x] Given `Wife and Kids` opens, then 3 member cards render above the summary strip with exact initials (`VB`/`#B84A39`, `OB`/`#3D5A6C`, `MB`/`#1E7A56`), roles/ages, highlights, and live open priority counts (`L2-020` AC3).
- [x] Given `"Makayla Brown"` is selected, then breadcrumb shows `Life Stack > Wife and Kids`, header shows `"Makayla Brown"` and `"Daughter · 6 years old"`, and `"Makayla Brown"` is active in the left rail (`L2-021` AC1).
- [x] Given a priority is added or toggled inside `"Vanessa Brown"` or `"Olivia Brown"`, when reloading and returning via breadcrumb to `Wife and Kids`, then the priority persists from `.NET` API and the member card's open count updates immediately (`L2-021` AC2, `L2-037` AC1).
- [x] Given `"Chat with Clara"` or an `Ask Clara` quick prompt is activated inside a member workspace, then `Chat` opens with `Clara`, submits the member-scoped prompt, and renders a deterministic simulated reply (`L2-021` AC3).

## Definition of done

Mark steps that do not apply as `N/A — <reason>`.

- [x] 1. L1/L2 requirements added or updated
- [x] 2. `docs/journeys.md` updated at start (target journey `J05` and current estimate)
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
- **Verification (2026-12-28):** Added dedicated ATDD suites [`FamilyMemberWorkspacesTests.cs`](../../backend/tests/TuttiHq.Api.Tests/FamilyMemberWorkspacesTests.cs) (`3/3` passed) and [`family-member-workspaces.spec.ts`](../../frontend/projects/tutti-hq-app/src/app/features/life-stack/family-member-workspaces.spec.ts) (`7/7` passed); added explicit `aria-label` to quick-jump family chips in `life-stack.page.ts` (`L2-038`) and direct `Back to Wife and Kids` recovery link in `family-member.page.ts` (`L2-037`).
