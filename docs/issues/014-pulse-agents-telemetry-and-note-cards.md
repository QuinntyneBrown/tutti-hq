# 014 — Life Stack pulse, Agents, Telemetry and Note cards

**Status:** Completed · **Type:** Slice · **Journey:** J09 · **Effort:** 1 day · **Depends on:** #010

**Epic:** [008 — Named dashboards, 12-column grid and operational cards](008-epic-named-dashboards-and-grid.md)

## Goal

Complete the remaining four operational summary and freeform cards so the operator can jump straight to Life Stack domains (`Life Stack pulse`) or specialist chats (`Agents`), scan `Telemetry` metrics in monospace tabular numerals, and edit persistent `Note` cards.

## Dependencies

- [010 — Live/Edit 12-column grid, FAB card templates and card overflow menu](010-dashboard-live-edit-grid-fab-and-card-menu.md)

## Requirements

- [L2-017](../specs/L2.md#l2-017-scheduled-work-life-stack-pulse-agents-telemetry-and-note-cards) — Scheduled Work, Life Stack Pulse, Agents, Telemetry, and Note Cards
- [L2-013](../specs/L2.md#l2-013-card-overflow-actions-inline-editing-and-deletion) — Card Overflow Actions, Inline Editing, and Deletion
- [L2-002](../specs/L2.md#l2-002-light-and-dark-workspace-theme-tokens-and-typography) — Light and Dark Workspace Theme Tokens and Typography

## Design

- **Magic Patterns:** [Tutti HQ Dashboard](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=mnzP8htErNoFPXX9Kikn6J) · [Design index](../designs.md) · [User journeys](../journeys.md)
- **Detailed design:** [Operate dashboard widgets](../detailed-designs/dashboards/operate-dashboard-widgets/README.md)
- **HTML mocks:** [Dashboard default](../mocks/pages/dashboard/default.html) · [Dashboard edit](../mocks/pages/dashboard/edit.html)
- **Design system tokens:** [tokens.css](../design-system/tokens/tokens.css) · [tokens.json](../design-system/tokens/tokens.json) (`--font-family-mono`, `--color-agent-*`, `--color-bg-subtle`, `--color-border-default`)
- **Library components imported from `@tutti/ui`:** [Card](../design-system/components/card.html) · [Avatar](../design-system/components/avatar.html) · [Description list](../design-system/components/description-list.html) · [Textarea](../design-system/components/textarea.html) · [Layout primitives](../design-system/components/layout-primitives.html)
- **Patterns & foundations:** [Typography](../design-system/foundations/typography.html) · [Spacing](../design-system/foundations/spacing.html) · [Content and tone](../design-system/patterns/content-and-tone.html)
- **UI restraint:** [AGENTS.md](../../AGENTS.md) — clean 2-column pulse/agent tile grids, tabular monospace telemetry figures, zero decorative sparklines or unrequested chart chrome.

## Acceptance tests (ATDD)

Write these first as failing tests tagged `// Traces to: L2-XXX` (xUnit for the API, Vitest for `@tutti/ui`, Playwright for end-to-end).

- [x] Given `Life Stack pulse` on `Daily HQ`, when `"Wife and Kids"` is clicked, then navigation opens `Life Stack` with `"Wife and Kids"` selected and no individual family member pre-selected (`L2-017` AC2).
- [x] Given `Agents` on `Consulting Command`, when any specialist tile is clicked, then navigation opens `Chat` with that specialist pre-selected (`L2-017` AC3).
- [x] Given `Telemetry` on `Consulting Command`, when inspected, then `Consulting` (`32.5 hrs`), `Photography` (`3 shoots`), and `Savings rate` (`34.2%`) render in `JetBrains Mono` with tabular numerals (`L2-017` AC4, `L2-002` AC3).
- [x] Given a `Note` card body is edited in Edit mode and saved, when reloaded, then the updated title and body persist from the `.NET` API (`L2-013` AC2).

## Definition of done

Mark steps that do not apply as `N/A — <reason>`.

- [x] 1. L1/L2 requirements added or updated
- [x] 2. `docs/journeys.md` updated at start (target journey `J09` and current estimate)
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
- **Verified ATDD coverage:** Dedicated unit, API, and E2E tests added in `PulseAgentsTelemetryNoteApiTests.cs` (2/2), `pulse-agents-telemetry-note.spec.ts` (4/4), and `frontend/e2e/tutti-hq.spec.ts` (all 4 ACs verified against live `.NET` API on port `5194`). Fixed `<select>` initial option selection in `chat.page.ts` so navigating from `Agents` card tiles reliably pre-selects the chosen specialist agent.
