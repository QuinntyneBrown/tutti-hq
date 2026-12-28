# 012 — Ask Tutti Bot, Meetings and Approvals cards

**Status:** Completed · **Type:** Slice · **Journey:** J03 · **Effort:** 2 days · **Depends on:** #007, #010

**Epic:** [008 — Named dashboards, 12-column grid and operational cards](008-epic-named-dashboards-and-grid.md)

## Goal

The operator launches quick chats from `Ask Tutti Bot`, joins active meetings or prepares agenda briefs in `Meetings`, and resolves paused agent actions via `Approve` or `Hold` in `Needs your sign-off`, with `.NET` persistence, deterministic simulated agent responses, and audit logging.

## Dependencies

- [007 — Simulated agent chat with Recents sync](007-simulated-agent-chat-and-recents.md)
- [010 — Live/Edit 12-column grid, FAB card templates and card overflow menu](010-dashboard-live-edit-grid-fab-and-card-menu.md)

## Requirements

- [L2-015](../specs/L2.md#l2-015-ask-tutti-bot-quick-chat-card) — Ask Tutti Bot Quick-Chat Card
- [L2-016](../specs/L2.md#l2-016-meetings-and-approvals-dashboard-cards) — Meetings and Approvals Dashboard Cards
- [L2-039](../specs/L2.md#l2-039-operational-observability-and-audit-logging) — Operational Observability and Audit Logging
- [L2-040](../specs/L2.md#l2-040-deterministic-simulated-specialist-agent-responses-via-net-backend) — Deterministic Simulated Specialist Agent Responses via .NET Backend

## Design

- **Magic Patterns:** [Tutti HQ Dashboard](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=mnzP8htErNoFPXX9Kikn6J) · [Design index](../designs.md) · [User journeys](../journeys.md)
- **Detailed design:** [Operate dashboard widgets](../detailed-designs/dashboards/operate-dashboard-widgets/README.md)
- **HTML mocks:** [Dashboard default](../mocks/pages/dashboard/default.html)
- **Design system tokens:** [tokens.css](../design-system/tokens/tokens.css) · [tokens.json](../design-system/tokens/tokens.json) (`--color-accent`, `--color-success-fg`, `--color-success-solid`, `--color-bg-subtle`, `--font-family-mono`)
- **Library components imported from `@tutti/ui`:** [Card](../design-system/components/card.html) · [Text field](../design-system/components/text-field.html) · [Button](../design-system/components/button.html) · [List](../design-system/components/list.html) · [Badge](../design-system/components/badge.html) · [Empty state](../design-system/components/empty-state.html) · [Toast](../design-system/components/toast.html)
- **Patterns & foundations:** [Data tables and lists](../design-system/patterns/data-tables-and-lists.html) · [Empty and error states](../design-system/patterns/empty-and-error-states.html) · [Notifications](../design-system/patterns/notifications.html) · [Content and tone](../design-system/patterns/content-and-tone.html)
- **UI restraint:** [AGENTS.md](../../AGENTS.md) — crisp single-line quick-chat input, quiet `All clear` Forest check empty state when zero approvals remain, zero redundant helper copy or badge clutter.

## Acceptance tests (ATDD)

Write these first as failing tests tagged `// Traces to: L2-XXX` (xUnit for the API, Vitest for `@tutti/ui`, Playwright for end-to-end).

- [x] Given the operator types `"Review today's consulting milestones"` in `Ask Tutti Bot` and clicks `Chat`, then `Chat` opens with `Tutti Bot`, creates a conversation with a deterministic simulated reply, prepends to `Recents`, and clears the card input (`L2-015` AC1, `L2-040` AC1).
- [x] Given the `Ask Tutti Bot` input is empty, when `Chat` is clicked, then `Chat` launches with `Tutti Bot` and submits `"Give me my morning briefing across consulting and photography."` (`L2-015` AC2).
- [x] Given active meeting `"Morning architecture triage"` (`Atlas`, `Vera`, `12:40`), when `Join` is clicked, then `Chat` opens with `Atlas` and submits `"Joining Morning architecture triage — summarize the retry cap decision."` for a deterministic reply (`L2-016` AC1).
- [x] Given upcoming meeting `"Release readiness check"` (`Tutti Bot`, `Milo`, `14:00`), when `Brief` is clicked, then the `.NET` API records the brief action and shows toast `"Prepared agenda brief"` (`L2-016` AC2).
- [x] Given seeded approvals (`"Merge PR #418 into main"` by `Atlas` and `"Transfer $4,620 to Q4 tax reserve"` by `Penn`), when `Approve` and `Hold` are clicked, then each decision persists via `.NET` API, writes an audit log record, shows confirmation toasts, and renders `"All clear"` with a Forest check icon once zero remain (`L2-016` AC3, `L2-039` AC1).

## Definition of done

Mark steps that do not apply as `N/A — <reason>`.

- [x] 1. L1/L2 requirements added or updated
- [x] 2. `docs/journeys.md` updated at start (target journey `J03` and current estimate)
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
