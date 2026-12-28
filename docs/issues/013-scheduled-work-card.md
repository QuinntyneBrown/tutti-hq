# 013 — Scheduled work card: run, pause and resume

**Status:** Completed · **Type:** Slice · **Journey:** J03 · **Effort:** 1 day · **Depends on:** #010

**Epic:** [008 — Named dashboards, 12-column grid and operational cards](008-epic-named-dashboards-and-grid.md)

## Goal

The operator runs recurring operational jobs (`Morning standup brief`, `Dependency & security audit`, `NAS photo backup verify`) on demand with simulated execution feedback and pauses or resumes jobs with persistent `.NET` state and audit logging.

## Dependencies

- [010 — Live/Edit 12-column grid, FAB card templates and card overflow menu](010-dashboard-live-edit-grid-fab-and-card-menu.md)

## Requirements

- [L2-017](../specs/L2.md#l2-017-scheduled-work-life-stack-pulse-agents-telemetry-and-note-cards) — Scheduled Work, Life Stack Pulse, Agents, Telemetry, and Note Cards
- [L2-039](../specs/L2.md#l2-039-operational-observability-and-audit-logging) — Operational Observability and Audit Logging
- [L2-040](../specs/L2.md#l2-040-deterministic-simulated-specialist-agent-responses-via-net-backend) — Deterministic Simulated Specialist Agent Responses via .NET Backend

## Design

- **Magic Patterns:** [Tutti HQ Dashboard](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=mnzP8htErNoFPXX9Kikn6J) · [Design index](../designs.md) · [User journeys](../journeys.md)
- **Detailed design:** [Operate dashboard widgets](../detailed-designs/dashboards/operate-dashboard-widgets/README.md)
- **HTML mocks:** [Dashboard default](../mocks/pages/dashboard/default.html)
- **Design system tokens:** [tokens.css](../design-system/tokens/tokens.css) · [tokens.json](../design-system/tokens/tokens.json) (`--color-success-fg`, `--color-success-bg`, `--color-fg-muted`, `--font-family-mono`)
- **Library components imported from `@tutti/ui`:** [Card](../design-system/components/card.html) · [List](../design-system/components/list.html) · [Button](../design-system/components/button.html) · [Badge](../design-system/components/badge.html) · [Spinner](../design-system/components/spinner.html) · [Toast](../design-system/components/toast.html)
- **Patterns & foundations:** [Data tables and lists](../design-system/patterns/data-tables-and-lists.html) · [Feedback and loading](../design-system/patterns/feedback-and-loading.html) · [Notifications](../design-system/patterns/notifications.html)
- **UI restraint:** [AGENTS.md](../../AGENTS.md) — compact rows with monospace cadence, clean `Run` and icon-only `Pause`/`Resume` toggle (`aria-label="Pause"` / `"Resume"`), strikethrough for paused rows without explanatory captions.

## Acceptance tests (ATDD)

Write these first as failing tests tagged `// Traces to: L2-XXX` (xUnit for the API, Vitest for `@tutti/ui`, Playwright for end-to-end).

- [x] Given a recurring job in `Scheduled work`, when `Run` is clicked, then the `.NET` backend initiates a deterministic simulated run, displays a Forest `"Running"` status indicator, and shows toast `"Started <title>"` (`L2-017` AC1, `L2-040`).
- [x] Given an active job, when `Pause` is clicked, then the job title displays strikethrough styling, the button `aria-label` changes to `"Resume"`, and the paused state persists across reload (`L2-017` AC1).
- [x] Given manual run or pause/resume mutations execute, when audited, then structured audit records are written to the `.NET` append-only audit trail (`L2-039` AC1).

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
- **Scope:** Strictly Magic Patterns (`o23nt8cjBzPcRRCSzVuSa8`); zero sign-in/login/auth; deterministic simulated execution only.
- **Living journeys:** Update [journeys.md](../journeys.md) `Completion %` and `Estimate (days)` on every change.
- **Verification (2026-12-28):** `ScheduledCardComponent` renders the Forest `Running` status via `@tutti/ui` `TuttiBadgeComponent` (`tone="success"`, `role="status"`). Dedicated ATDD tests added in `backend/tests/TuttiHq.Api.Tests/ScheduledWorkApiTests.cs` (3/3 passed) and `frontend/projects/tutti-hq-app/src/app/features/dashboard/scheduled-card.spec.ts` (4/4 passed); Playwright E2E dashboard suite in `frontend/e2e/tutti-hq.spec.ts` verifies `Started` toast, pause strikethrough, `aria-label="Resume"`, reload persistence, and resume (passed).
