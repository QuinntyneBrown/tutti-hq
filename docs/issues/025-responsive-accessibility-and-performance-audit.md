# 025 — Responsive, accessibility and performance acceptance audit

**Status:** Completed · **Type:** Slice · **Journey:** n/a · **Effort:** 1.5 days · **Depends on:** #011, #012, #013, #014, #017, #019, #021, #022, #023, #024

## Goal

Verify the complete Tutti HQ MVP end-to-end across all 13 journeys (`J01`–`J13`): zero horizontal overflow across XS/SM/MD/LG/XL, full WCAG 2.2 AA contrast and keyboard/DOM compliance in Paper Light and Night Dark, FCP/LCP/navigation/search/drag performance budgets, XSS output-encoding verification, zero `@tutti/ui` duplication in `tutti-hq-app`, and zero auth/scope creep.

## Dependencies

- [011 — Direct drag-to-reorder and drag-to-resize cards](011-dashboard-drag-reorder-and-resize.md)
- [012 — Ask Tutti Bot, Meetings and Approvals cards](012-ask-tutti-bot-meetings-and-approvals-cards.md)
- [013 — Scheduled work card: run, pause and resume](013-scheduled-work-card.md)
- [014 — Life Stack pulse, Agents, Telemetry and Note cards](014-pulse-agents-telemetry-and-note-cards.md)
- [017 — Wife and Kids nested family member workspaces](017-wife-and-kids-family-member-workspaces.md)
- [019 — Chat working folder picker and trusted folder guard](019-chat-working-folder-and-trusted-folder-guard.md)
- [021 — Specialist agents directory, filters and custom agent creation](021-specialist-agents-directory-and-creation.md)
- [022 — Settings: appearance and trusted filesystem folders](022-workspace-settings-appearance-and-trusted-folders.md)
- [023 — Documents library with live search](023-documents-library-and-search.md)
- [024 — Videos gallery and playback](024-videos-gallery-and-playback.md)

## Requirements

- [L2-003](../specs/L2.md#l2-003-ui-and-design-restraint-compliance) — UI and Design Restraint Compliance
- [L2-030](../specs/L2.md#l2-030-viewport-adaptation-across-xs-sm-md-lg-and-xl-breakpoints) — Viewport Adaptation Across XS, SM, MD, LG, and XL Breakpoints
- [L2-032](../specs/L2.md#l2-032-input-validation-output-encoding-and-file-upload-hardening) — Input Validation, Output Encoding, and File Upload Hardening
- [L2-035](../specs/L2.md#l2-035-page-load-interaction-latency-and-frame-rate-budgets) — Page Load, Interaction Latency, and Frame-Rate Budgets
- [L2-036](../specs/L2.md#l2-036-filtering-search-and-workspace-data-scalability) — Filtering, Search, and Workspace Data Scalability
- [L2-038](../specs/L2.md#l2-038-wcag-22-aa-accessibility-in-light-and-dark-themes) — WCAG 2.2 AA Accessibility in Light and Dark Themes
- [L2-042](../specs/L2.md#l2-042-angular-multi-project-workspace-and-dedicated-shared-components-library) — Angular Multi-Project Workspace and Dedicated Shared Components Library
- [L2-043](../specs/L2.md#l2-043-strict-magic-patterns-mvp-scope-and-direct-operator-entry) — Strict Magic Patterns MVP Scope and Direct Operator Entry

## Design

- **Magic Patterns:** [Tutti HQ Dashboard](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=mnzP8htErNoFPXX9Kikn6J) · [Logo Sheet](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=jTyT3eWCVKLvZVqLR8yJmF) · [Design index](../designs.md) · [User journeys](../journeys.md)
- **Detailed design:** [Detailed designs overview](../detailed-designs/README.md)
- **HTML mocks:** [HTML mocks index](../mocks/index.html)
- **Design system tokens & foundations:** [tokens.css](../design-system/tokens/tokens.css) · [tokens.json](../design-system/tokens/tokens.json) · [Accessibility](../design-system/foundations/accessibility.html) · [Responsive](../design-system/foundations/responsive.html) · [Color](../design-system/foundations/color.html) · [Elevation](../design-system/foundations/elevation.html) · [Motion](../design-system/foundations/motion.html)
- **Patterns:** [Navigation and page structure](../design-system/patterns/navigation-and-page-structure.html) · [Content and tone](../design-system/patterns/content-and-tone.html)
- **Library audit:** [Design system index](../design-system/index.html) — verify all 40 design system components live solely in `projects/tutti-ui` (`@tutti/ui`).
- **UI restraint:** [AGENTS.md](../../AGENTS.md) — audit every rendered view for zero redundant meta labels, zero helper banners, zero stepper buttons, quiet `...` menus, and zero auth routes.

## Acceptance tests (ATDD)

Write these first as failing tests tagged `// Traces to: L2-XXX` (Playwright end-to-end + `axe-core` + static architecture audit).

- [x] Given `390px` (XS), `768px` (MD), and `1280px` (XL) viewports across every route (`Dashboard`, `Life Stack`, `Wife and Kids`, `Vanessa Brown`, `Olivia Brown`, `Makayla Brown`, `Chat`, `Documents`, `Videos`, `Settings`, `Agents`), then `scrollWidth <= innerWidth` and column counts match breakpoints (`L2-030` AC1–AC3).
- [x] Given Paper Light and Night Dark themes across every view, when audited with `axe-core` and keyboard-only traversal (`Tab`, `Shift+Tab`, `Enter`, `Space`, `Escape`), then all contrast ratios pass WCAG 2.2 AA (`>= 4.5:1` / `>= 3:1`), zero nested interactive controls exist, zero missing accessible names exist, and zero keyboard traps occur (`L2-038` AC1–AC3).
- [x] Given XSS payloads (`<script>alert(1)</script>`, inline event handlers) in dashboard names, note cards, tasks, and chat messages, then every payload renders strictly as inert literal text (`L2-032` AC1).
- [x] Given cold load and 20 consecutive view transitions, then `FCP <= 1000ms`, `LCP <= 2000ms`, p95 view-render latency `<= 100ms`, and Edit-mode card resize maintains `>= 60fps` (`L2-035` AC1–AC3).
- [x] Given static inspection of `projects/tutti-hq-app`, then zero duplicated brand SVGs or design system primitives exist outside `projects/tutti-ui` and zero `/login`, `/signin`, `/register`, or `/auth/*` routes exist (`L2-042` AC3, `L2-043` AC2).

## Definition of done

Mark steps that do not apply as `N/A — <reason>`.

- [x] 1. L1/L2 requirements added or updated
- [x] 2. `docs/journeys.md` updated at start (verify all 13 journeys `J01`–`J13`)
- [x] 3. Magic Patterns design confirmed (final visual parity across Paper Light and Night Dark)
- [x] 4. HTML mocks match the design (UI)
- [x] 5. Shared Angular components library (`@tutti/ui`) verified as single source of truth (zero duplication in `tutti-hq-app`)
- [x] 6. Detailed design or notes updated
- [x] 7. Automated tests written and passing (full API + `@tutti/ui` + Playwright E2E + `issues-viewer` suite)
- [x] 8. `docs/journeys.md` updated on completion (verified `100%` completion across `J01`–`J13`, `0` days remaining), requirement and issue statuses updated, pushed to `main`

## Notes

- **Architecture (non-negotiable):** `.NET` ASP.NET Core Web API (`backend/`) + Angular multi-project workspace (`frontend/`: `@tutti/ui` library + `tutti-hq-app`).
- **Scope:** Strictly Magic Patterns (`o23nt8cjBzPcRRCSzVuSa8`); zero sign-in/login/auth; deterministic simulated agents only.
- **Living journeys:** Update [journeys.md](../journeys.md) `Completion %` and `Estimate (days)` on every change.
- **Audit verification (2026-12-28):** Added dedicated Playwright + `axe-core` + static architecture suite (`frontend/e2e/audit-025.spec.ts`, **7/7 passed** in `33.0s`). Fixed 4 genuine WCAG 2.2 AA defects uncovered during the audit:
  1. `TuttiSegmentTabsComponent`: moved the `New dashboard` `+` button outside `role="tablist"` (`aria-required-children`).
  2. `.hq-pulse-tile`: added explicit `background: transparent` so Night Dark tile text no longer renders on browser default light `buttonface` (`color-contrast`).
  3. `TuttiFileUploadComponent`: added `[attr.aria-label]="buttonLabel()"` on the visually hidden file input (`label`).
  4. `LifeStackPage`: added a non-breaking space inside the family quick-jump chip label span so visible text (`Olivia 10`, `Makayla 6`) matches `aria-label` (`label-content-name-mismatch`).
- **Measured budgets:** Cold-load `FCP=84.0ms` (`<= 1000ms`), `LCP=152.0ms` (`<= 2000ms`), 20 nav transitions `p95=47.7ms` / `median=26.2ms` (`<= 100ms`), Edit-mode resize rAF `avg=15.1ms` (`~66fps`). All suites passing: `npm test` (4/4), `dotnet test` (128/128), `@tutti/ui` Vitest (20/20), `tutti-hq-app` Vitest (85/85), Playwright Slice 025 audit (7/7).
