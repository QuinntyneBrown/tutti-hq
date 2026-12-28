# 028 — Rebuild HTML mocks from new Magic Patterns designs

**Status:** Completed · **Type:** Slice · **Journey:** J01 · **Effort:** 2 days · **Depends on:** #027

## Goal

Update and expand the static HTML mock suite in `docs/mocks/` to match all 18 redesigned screens in the canonical Magic Patterns file (`o23nt8cjBzPcRRCSzVuSa8`): Dashboard, Life Stack overview, Wife and Kids, Vanessa Brown (DueQ Ledger + Oggio Outings), Olivia Brown, Makayla Brown, Photography, Software Consulting, Health, Nutrition, Shopping, Finance and Saving, Chat, Documents, Videos, Settings, Agents, and Dialogs, Messages & Toasts (`system-ui`), plus all overlay dialogs and workspace toast notifications in every required state, Paper Light and Night Dark, responsive from 360px to 1280px.

## Dependencies

- [027 — Implement Vanessa Brown DueQ Ledger and Family Outings](027-vanessa-brown-dueq-ledger-and-family-outings.md)

## Requirements

- [L2-046](../specs/L2.md#l2-046-static-html-mock-suite-parity-with-canonical-magic-patterns-screens) — Static HTML Mock Suite Parity with Canonical Magic Patterns Screens
- [L2-001](../specs/L2.md#l2-001-brand-mark-wordmark-lockups-and-app-icons) — Brand Mark, Wordmark, Lockups, and App Icons
- [L2-002](../specs/L2.md#l2-002-light-and-dark-workspace-theme-tokens-and-typography) — Light and Dark Workspace Theme Tokens and Typography
- [L2-003](../specs/L2.md#l2-003-ui-and-design-restraint-compliance) — UI and Design Restraint Compliance
- [L2-030](../specs/L2.md#l2-030-viewport-adaptation-across-xs-sm-md-lg-and-xl-breakpoints) — Viewport Adaptation Across XS, SM, MD, LG, and XL Breakpoints
- [L2-038](../specs/L2.md#l2-038-wcag-22-aa-accessibility-in-light-and-dark-themes) — WCAG 2.2 AA Accessibility in Light and Dark Themes
- [L2-043](../specs/L2.md#l2-043-strict-magic-patterns-mvp-scope-and-direct-operator-entry) — Strict Magic Patterns MVP Scope and Direct Operator Entry

## Design

- **Magic Patterns:** [Tutti HQ Dashboard](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=mnzP8htErNoFPXX9Kikn6J) (18 screens) · [Design index](../designs.md) · [User journeys](../journeys.md)
- **HTML mocks gallery:** [docs/mocks/index.html](../mocks/index.html) · [docs/mocks/README.md](../mocks/README.md) · [docs/mocks/manifest.json](../mocks/manifest.json)
- **Design system tokens & kit:** [tokens.css](../design-system/tokens/tokens.css) · [components.css](../design-system/assets/components.css)

## Acceptance tests (ATDD)

- [x] Given `docs/mocks/manifest.json` is audited against Magic Patterns (`o23nt8cjBzPcRRCSzVuSa8`), then every one of the 18 Magic Patterns screens, 6 overlay dialogs, and workspace toasts is represented with every required state (`default`, `loading`, `empty`, `error`, plus screen-specific states like `edit`, `olivia`, `makayla`, `vanessa-drawer`, `playing`, `expanded`, `drag-drop`, `no-results`, `invalid`, `busy`, `confirm`, `stacked`) (`L2-046`).
- [x] Given `python3 .agents/skills/writing-html-mocks/scripts/check_mocks.py docs/mocks --write` runs, then it exits `0` with `0 errors` and `0 warnings`, regenerating `docs/mocks/index.html` and the `docs/mocks/README.md` coverage matrix (`L2-046`, `L2-038`).
- [x] Given `check_contrast.py` runs on `docs/design-system/tokens/tokens.css`, then `108/108` pairs pass WCAG 2.2 AA in Paper Light and Night Dark (`L2-002`, `L2-038`).
- [x] Given rendered Chromium screenshots of updated mocks at desktop (`1280×800`) and mobile (`390×844`) in both Paper Light and Night Dark, then zero unintended horizontal overflow and clean visual parity with Magic Patterns are verified (`L2-030`, `L2-046`).
- [x] Given `npm test`, `npm run build`, and `npm run test:ui` run, then all tests and builds pass with zero broken links in `docs/issues/` (`L2-042`, `L2-046`).

## Definition of done

Mark steps that do not apply as `N/A — <reason>`.

- [x] 1. L1/L2 requirements added or updated
- [x] 2. `docs/journeys.md` updated at start (target journey and current estimate)
- [x] 3. Magic Patterns design confirmed (UI)
- [x] 4. HTML mocks match the design (UI)
- [x] 5. Shared Angular components library updated (UI, single source of truth — CSS tokens/classes synced)
- [x] 6. Detailed design or notes updated (`docs/designs.md` and `docs/mocks/README.md`)
- [x] 7. Automated tests written and passing (`check_mocks.py`, `check_contrast.py`, Playwright screenshot/overflow check, `npm test`, `npm run build`, `npm run test:ui`)
- [x] 8. `docs/journeys.md` updated on completion (verified `Completion %` and updated `Estimate (days)`), requirement and issue statuses updated, pushed to `main`

## Notes

- **User request:** `implement the html mocks based on the new Magic patterns designs`
- **Preserves existing mock paths:** Keeps all previously linked paths (`family-member/`, `life-domain/`, `dashboard/`, `life-stack/`, `wife-and-kids/`, `chat/`, `documents/`, `videos/`, `settings/`, `agents/`, and all 5 existing dialogs + `hq-toast`) updated to the new designs while adding the 6 new bespoke screens (`software-consulting`, `health`, `nutrition`, `shopping`, `finance-and-saving`, `system-ui`) and `confirm-delete` dialog.
- **No sign-in or auth screens:** Strictly scoped to the 18 Magic Patterns screens per `L2-043`.
