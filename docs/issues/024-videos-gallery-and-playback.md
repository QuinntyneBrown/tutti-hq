# 024 — Videos gallery and playback

**Status:** Completed · **Type:** Slice · **Journey:** J13 · **Effort:** 1 day · **Depends on:** #005

**Epic:** [020 — Agents directory, documents, videos and settings](020-epic-agents-media-and-settings.md)

## Goal

The operator browses workspace videos in a responsive 2-column 16:9 gallery with status and monospace duration badges and starts playback cleanly with accessible confirmation feedback.

## Dependencies

- [005 — Workspace shell: top bar, navigation rail, Recents, toasts and state frame](005-workspace-shell-nav-recents-and-toasts.md)

## Requirements

- [L2-028](../specs/L2.md#l2-028-videos-gallery-listing-and-playback-initiation) — Videos Gallery Listing and Playback Initiation
- [L2-030](../specs/L2.md#l2-030-viewport-adaptation-across-xs-sm-md-lg-and-xl-breakpoints) — Viewport Adaptation Across XS, SM, MD, LG, and XL Breakpoints
- [L2-037](../specs/L2.md#l2-037-state-persistence-and-loading-empty-and-error-states) — State Persistence and Loading, Empty, and Error States

## Design

- **Magic Patterns:** [Tutti HQ Dashboard](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=mnzP8htErNoFPXX9Kikn6J) · [Design index](../designs.md) · [User journeys](../journeys.md)
- **Detailed design:** [Browse videos gallery](../detailed-designs/workspace-media/browse-videos-gallery/README.md)
- **HTML mocks:** [Videos default](../mocks/pages/videos/default.html) · [Videos loading](../mocks/pages/videos/loading.html) · [Videos empty](../mocks/pages/videos/empty.html) · [Videos error](../mocks/pages/videos/error.html)
- **Design system tokens:** [tokens.css](../design-system/tokens/tokens.css) · [tokens.json](../design-system/tokens/tokens.json) (`--color-bg-media`, `--color-bg-media-scrim`, `--color-bg-media-pill`, `--color-fg-on-media`, `--color-accent`, `--font-family-mono`)
- **Library components imported from `@tutti/ui`:** [Card](../design-system/components/card.html) · [Badge](../design-system/components/badge.html) · [Button](../design-system/components/button.html) · [Layout primitives](../design-system/components/layout-primitives.html) · [Empty state](../design-system/components/empty-state.html) · [Toast](../design-system/components/toast.html)
- **Patterns & foundations:** [Empty and error states](../design-system/patterns/empty-and-error-states.html) · [Notifications](../design-system/patterns/notifications.html) · [Responsive](../design-system/foundations/responsive.html) · [Shape](../design-system/foundations/shape.html)
- **UI restraint:** [AGENTS.md](../../AGENTS.md) — crisp 16:9 dark preview frame with semantic media tokens (zero raw RGBA literals), centered circular Signal play trigger (`aria-label="Play <title>"`), 1 column `<576px` / 2 columns `>=576px`.

## Acceptance tests (ATDD)

Write these first as failing tests tagged `// Traces to: L2-XXX` (xUnit for the API, Vitest for `@tutti/ui`, Playwright for end-to-end).

- [x] Given the 4 seeded workspace videos exist, when `Videos` opens, then each card renders a 16:9 preview frame, top-left status badge, bottom-right `JetBrains Mono` duration badge, title, summary, domain badge, and creation date with zero text overlap or aspect-ratio distortion (`L2-028` AC1).
- [x] Given the play button (`aria-label="Play Tutti HQ — Agent Queue Cutover Walkthrough"`) is activated, then playback initiates and displays toast `"Playing \"Tutti HQ — Agent Queue Cutover Walkthrough\" (04:18)"` (`L2-028` AC2).
- [x] Given zero videos exist, then an uncluttered empty state renders with zero broken card skeletons (`L2-028` AC3, `L2-037`).

## Definition of done

Mark steps that do not apply as `N/A — <reason>`.

- [x] 1. L1/L2 requirements added or updated
- [x] 2. `docs/journeys.md` updated at start (target journey `J13` and current estimate)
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
- **Verification (2026-12-28):** Added dedicated ATDD suites `backend/tests/TuttiHq.Api.Tests/VideosGalleryApiTests.cs` (4/4 passed) and `frontend/projects/tutti-hq-app/src/app/features/videos/videos.page.spec.ts` (4/4 passed) covering `L2-028`, `L2-030`, and `L2-037`; `npm test` passed (4/4).
