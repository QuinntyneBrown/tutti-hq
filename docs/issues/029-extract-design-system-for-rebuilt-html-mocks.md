# 029 — Extract design system for rebuilt HTML mocks

**Status:** Completed · **Type:** Slice · **Journey:** J01 · **Effort:** 1.5 days · **Depends on:** #028

## Goal

Re-extract and expand `docs/design-system/` from the rebuilt 23-screen / 102-file static HTML mock suite in `docs/mocks/` (covering all 18 redesigned Magic Patterns screens in `o23nt8cjBzPcRRCSzVuSa8`): eliminate raw color literals and spacing/typography drift harvested from the v2 mocks, normalize new semantic tokens (`--color-loan-fg`, `--color-bg-media-track`, `--color-toast-action`, `--color-toast-action-hover`), export updated DTCG `tokens/tokens.json` (315 tokens), verify `150/150` WCAG 2.2 AA contrast pairs, document 4 new harvested components (`Stat / KPI hero`, `Disclosure list`, `Video card`, `Chat composer`), update existing foundation/component pages and shared navigation across all 65 pages, and verify every page in Chromium across Paper Light and Night Dark at `360×800` and `1280×800`.

## Dependencies

- [028 — Rebuild HTML mocks from new Magic Patterns designs](028-rebuild-html-mocks-from-new-magic-patterns-designs.md)

## Requirements

- [L2-046](../specs/L2.md#l2-046-static-html-mock-suite-parity-with-canonical-magic-patterns-screens) — Static HTML Mock Suite Parity with Canonical Magic Patterns Screens
- [L2-001](../specs/L2.md#l2-001-brand-mark-wordmark-lockups-and-app-icons) — Brand Mark, Wordmark, Lockups, and App Icons
- [L2-002](../specs/L2.md#l2-002-light-and-dark-workspace-theme-tokens-and-typography) — Light and Dark Workspace Theme Tokens and Typography
- [L2-003](../specs/L2.md#l2-003-ui-and-design-restraint-compliance) — UI and Design Restraint Compliance
- [L2-030](../specs/L2.md#l2-030-viewport-adaptation-across-xs-sm-md-lg-and-xl-breakpoints) — Viewport Adaptation Across XS, SM, MD, LG, and XL Breakpoints
- [L2-038](../specs/L2.md#l2-038-wcag-22-aa-accessibility-in-light-and-dark-themes) — WCAG 2.2 AA Accessibility in Light and Dark Themes
- [L2-042](../specs/L2.md#l2-042-angular-multi-project-workspace-and-dedicated-shared-components-library) — Angular Multi-Project Workspace and Dedicated Shared Components Library

## Design

- **Design system entry:** [docs/design-system/index.html](../design-system/index.html) · [docs/design-system/README.md](../design-system/README.md)
- **Tokens & stylesheet:** [tokens.css](../design-system/tokens/tokens.css) · [tokens.json](../design-system/tokens/tokens.json) · [contrast-pairs.json](../design-system/tokens/contrast-pairs.json) · [components.css](../design-system/assets/components.css)
- **New components (4):** [Stat / KPI hero](../design-system/components/stat-hero.html) · [Disclosure list](../design-system/components/disclosure-list.html) · [Video card](../design-system/components/video-card.html) · [Chat composer](../design-system/components/chat-composer.html)
- **Updated foundations & components:** [Color](../design-system/foundations/color.html) · [Card](../design-system/components/card.html) · [Dialog](../design-system/components/dialog.html) · [Empty state](../design-system/components/empty-state.html) · [Toast](../design-system/components/toast.html) · [Sidebar navigation](../design-system/components/sidebar-navigation.html)
- **Source mocks:** [docs/mocks/index.html](../mocks/index.html) · [docs/mocks/manifest.json](../mocks/manifest.json)

## Acceptance tests (ATDD)

- [x] Given `harvest_styles.py docs/mocks --classes` runs over all 102 HTML mocks, then all raw color literals (`#f49b8d`, `rgba(255, 255, 255, 0.22)`), off-grid sizes (`0.6875rem`, `1.375rem`, `2.625rem`), raw z-indexes (`0`/`1`/`2`), and stale token copies are normalized into `tokens.css` and `components.css` and logged in `docs/design-system/README.md` (`L2-002`, `L2-046`).
- [x] Given `python3 .agents/skills/extracting-design-systems/scripts/check_design_system.py docs/design-system` runs, then it exits `0` across all **65 pages** (12 foundations, 44 components, 8 patterns, index) with `0 errors` and `0 warnings` (`L2-038`, `L2-046`).
- [x] Given `check_contrast.py docs/design-system/tokens/tokens.css` and `tokens_to_json.py` run, then `150/150` WCAG 2.2 AA contrast checks pass in Paper Light & Night Dark and `tokens/tokens.json` exports `315` valid DTCG tokens (`L2-002`, `L2-038`).
- [x] Given `check_mocks.py docs/mocks` runs after closing the loop with `docs/design-system/` tokens and components CSS, then all `23 screens / 102 mocks` pass with `0 errors` and `0 warnings` (`L2-046`).
- [x] Given headless Chromium audits `docs/design-system/` at `360×800` and `1280×800` in Paper Light and Night Dark, then `0` horizontal overflows, `0` console errors, `0` failed live contrast ratios, and clean visual screenshots are verified (`L2-030`, `L2-038`).
- [x] Given `npm test`, `npm run build`, and `npm run test:ui` run, then all tests and builds pass cleanly (`L2-042`).

## Definition of done

Mark steps that do not apply as `N/A — <reason>`.

- [x] 1. L1/L2 requirements added or updated
- [x] 2. `docs/journeys.md` updated at start (target journey and current estimate)
- [x] 3. Magic Patterns design confirmed (UI)
- [x] 4. HTML mocks match the design (UI)
- [x] 5. Shared Angular components library updated (UI, single source of truth — `frontend/projects/tutti-ui/styles/tokens.css` and `components.css` byte-identical with `docs/design-system/`)
- [x] 6. Detailed design or notes updated (`docs/design-system/` 65 pages, `tokens.json`, `README.md` drift log & changelog)
- [x] 7. Automated tests written and passing (`check_design_system.py`, `check_contrast.py`, `check_mocks.py`, Playwright Chromium audit, `npm test`, `npm run build`, `npm run test:ui`)
- [x] 8. `docs/journeys.md` updated on completion (verified `Completion %` and updated `Estimate (days)`), requirement and issue statuses updated, pushed to `main`

## Notes

- **User request:** `/goal /extracting-design-systems for all html mocks`
- **Stable URLs:** Preserves all 40 existing component pages, 12 foundation pages, and 8 pattern pages while adding the 4 newly harvested component pages (`stat-hero.html`, `disclosure-list.html`, `video-card.html`, `chat-composer.html`) for 44 components / 65 pages total.
