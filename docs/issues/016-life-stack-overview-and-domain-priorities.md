# 016 — Life Stack overview, domain detail and interactive priorities

**Status:** Completed · **Type:** Slice · **Journey:** J04 · **Effort:** 2.5 days · **Depends on:** #007

**Epic:** [015 — Life Stack domains and Wife and Kids family workspaces](015-epic-life-stack-and-family.md)

## Goal

The operator browses all seven Life Stack domains in a responsive grid with live open-priority counts, opens any domain detail workspace, adds and toggles persistent `Active priorities`, and launches domain-scoped `Ask <Agent>` prompts into simulated Chat.

## Dependencies

- [007 — Simulated agent chat with Recents sync](007-simulated-agent-chat-and-recents.md)

## Requirements

- [L2-018](../specs/L2.md#l2-018-life-stack-seven-domain-overview-grid) — Life Stack Seven-Domain Overview Grid
- [L2-019](../specs/L2.md#l2-019-life-stack-domain-detail-view-and-interactive-priorities) — Life Stack Domain Detail View and Interactive Priorities
- [L2-030](../specs/L2.md#l2-030-viewport-adaptation-across-xs-sm-md-lg-and-xl-breakpoints) — Viewport Adaptation Across XS, SM, MD, LG, and XL Breakpoints
- [L2-032](../specs/L2.md#l2-032-input-validation-output-encoding-and-file-upload-hardening) — Input Validation, Output Encoding, and File Upload Hardening
- [L2-037](../specs/L2.md#l2-037-state-persistence-and-loading-empty-and-error-states) — State Persistence and Loading, Empty, and Error States

## Design

- **Magic Patterns:** [Tutti HQ Dashboard](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=mnzP8htErNoFPXX9Kikn6J) · [Design index](../designs.md) · [User journeys](../journeys.md)
- **Detailed design:** [Manage Life Stack domains](../detailed-designs/life-stack/manage-life-stack-domains/README.md)
- **HTML mocks:** [Life Stack default](../mocks/pages/life-stack/default.html) · [Life Stack loading](../mocks/pages/life-stack/loading.html) · [Life Stack empty](../mocks/pages/life-stack/empty.html) · [Life Stack error](../mocks/pages/life-stack/error.html) · [Life domain default](../mocks/pages/life-domain/default.html) · [Life domain loading](../mocks/pages/life-domain/loading.html) · [Life domain empty](../mocks/pages/life-domain/empty.html) · [Life domain error](../mocks/pages/life-domain/error.html)
- **Design system tokens:** [tokens.css](../design-system/tokens/tokens.css) · [tokens.json](../design-system/tokens/tokens.json) (`--color-success-solid`, `--color-agent-*`, `--font-family-mono`, `--layout-breakpoint-sm`, `--layout-breakpoint-lg`, `--layout-breakpoint-xl`)
- **Library components imported from `@tutti/ui`:** [Card](../design-system/components/card.html) · [Breadcrumb](../design-system/components/breadcrumb.html) · [Checkbox](../design-system/components/checkbox.html) · [List](../design-system/components/list.html) · [Text field](../design-system/components/text-field.html) · [Inline message](../design-system/components/inline-message.html) · [Avatar](../design-system/components/avatar.html) · [Badge](../design-system/components/badge.html) · [Button](../design-system/components/button.html) · [Layout primitives](../design-system/components/layout-primitives.html) · [Empty state](../design-system/components/empty-state.html) · [Toast](../design-system/components/toast.html)
- **Patterns & foundations:** [Navigation and page structure](../design-system/patterns/navigation-and-page-structure.html) · [Data tables and lists](../design-system/patterns/data-tables-and-lists.html) · [Forms](../design-system/patterns/forms.html) · [Empty and error states](../design-system/patterns/empty-and-error-states.html) · [Responsive](../design-system/foundations/responsive.html)
- **UI restraint:** [AGENTS.md](../../AGENTS.md) — non-wrapping monospace priority due dates, single-line dedicated-agent summary strip alignment, 1.5fr / 1fr desktop priorities + prompts split with clean whitespace and zero filler banners.

## Acceptance tests (ATDD)

Write these first as failing tests tagged `// Traces to: L2-XXX` (xUnit for the API, Vitest for `@tutti/ui`, Playwright for end-to-end).

- [x] Given `Life Stack` overview loads, then all 7 domains (`Wife and Kids`, `Photography`, `Software Consulting`, `Health`, `Nutrition`, `Shopping`, `Finance and Saving`) render in exact order with accurate `<N> open` counts (`L2-018` AC1).
- [x] Given a domain card trigger receives keyboard focus and `Enter`/`Space`, then that domain's detail view opens (`L2-018` AC3).
- [x] Given `"Photography"` detail view, when `"Confirm lighting modifiers for Morales shoot"` is submitted, then it prepends to `Active priorities`, persists via `.NET` API, clears the input, and displays toast `"Added task to Photography"`; blank or `> 500`-char inputs reject with inline error (`L2-019` AC1, AC2, `L2-032` AC3).
- [x] Given an incomplete priority row is clicked, then it toggles Forest checked with strikethrough, persists, and immediately decrements the overview's `<N> open` counter by `1` (`L2-018` AC2, `L2-019` AC3).
- [x] Given any `Ask <Agent>` prompt button is clicked, then `Chat` opens with the domain's paired agent, submits the prompt, and renders a deterministic simulated reply (`L2-019` AC4).
- [x] Given an optimistic priority toggle fails on the server, then UI reverts to last confirmed state and displays a `danger` toast (`L2-037` AC3).

## Definition of done

Mark steps that do not apply as `N/A — <reason>`.

- [x] 1. L1/L2 requirements added or updated
- [x] 2. `docs/journeys.md` updated at start (target journey `J04` and current estimate)
- [x] 3. Magic Patterns design confirmed (UI)
- [x] 4. HTML mocks match the design (UI)
- [x] 5. Shared Angular components library (`@tutti/ui`) consumed exclusively (zero duplicated primitives in `tutti-hq-app`)
- [x] 6. Detailed design or notes updated
- [x] 7. Automated tests written and passing
- [x] 8. `docs/journeys.md` updated on completion (verified `Completion %` and updated `Estimate (days)`), requirement and issue statuses updated, pushed to `main`

## Notes

- **Architecture (non-negotiable):** `.NET` ASP.NET Core Web API (`backend/`) + Angular multi-project workspace (`frontend/`: `@tutti/ui` library + `tutti-hq-app`).
- **Scope:** Strictly Magic Patterns (`o23nt8cjBzPcRRCSzVuSa8`); zero sign-in/login/auth; deterministic simulated agents only.
- **Superseding UI change (`#026`):** [026 — Remove dedicated agent and chat UI from Life Stack](026-remove-dedicated-agent-chat-from-life-stack.md) subsequently removed `"Chat with <Agent>"`, `"Dedicated agent"` summary cards, `"Ask <Agent>"` prompt panels, and overview `"Agent:"` footers across Life Stack (`L2-018`, `L2-019`).
- **Empty states & E2E verification:** `LifeStackPage` renders an explicit `empty` `TuttiStateFrameComponent` (`No domains configured`) when zero domains exist, `TuttiPriorityListComponent` renders an empty priorities state (`No priorities yet.`), and `frontend/e2e/tutti-hq.spec.ts` verifies the full Photography domain flow end-to-end.
- **Living journeys:** Update [journeys.md](../journeys.md) `Completion %` and `Estimate (days)` on every change.
