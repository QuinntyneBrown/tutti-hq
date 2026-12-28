# 012 — Ask Tutti Bot, Meetings and Approvals cards

**Status:** Open · **Type:** Slice · **Journey:** J03 · **Effort:** 2 days · **Depends on:** #007, #010

## Goal

The operator quick-chats Tutti Bot, joins or briefs meetings and approves or holds paused agent actions from the dashboard.

## Dependencies

- [007 — Simulated agent chat with Recents sync](007-simulated-agent-chat-and-recents.md)
- [010 — Live/Edit 12-column grid, FAB card templates and card overflow menu](010-dashboard-live-edit-grid-fab-and-card-menu.md)
- Parent epic: [008 — Named dashboards, 12-column grid and operational cards](008-epic-named-dashboards-and-grid.md)

## Requirements

- [L2-015](../specs/L2.md#l2-015-ask-tutti-bot-quick-chat-card) — Ask Tutti Bot Quick-Chat Card
- [L2-016](../specs/L2.md#l2-016-meetings-and-approvals-dashboard-cards) — Meetings and Approvals Dashboard Cards
- [L2-039](../specs/L2.md#l2-039-operational-observability-and-audit-logging) — Operational Observability and Audit Logging
- [L2-040](../specs/L2.md#l2-040-deterministic-simulated-specialist-agent-responses-via-net-backend) — Deterministic Simulated Specialist Agent Responses via .NET Backend

## Design

- [Magic Patterns file](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8) · [Design index](../designs.md) · [User journeys](../journeys.md)
- [Operate dashboard widgets design](../detailed-designs/dashboards/operate-dashboard-widgets/README.md)
- [Dashboard mock](../mocks/pages/dashboard/default.html)
- [AGENTS.md UI restraint](../../AGENTS.md)

## Acceptance tests (ATDD)

Write these first as failing tests tagged `// Traces to: L2-XXX` (xUnit for the API, Vitest for `@tutti/ui`, Playwright for end-to-end).

- [ ] Given a prompt in Ask Tutti Bot, then Chat opens with Tutti Bot, a new conversation with a simulated reply, Recents updated and input cleared (L2-015 AC1).
- [ ] Given an empty prompt, then the morning briefing prompt is sent (L2-015 AC2).
- [ ] Given Join on `Morning architecture triage`, then Chat with Atlas opens with the joining prompt (L2-016 AC1).
- [ ] Given Brief on `Release readiness check`, then the backend records it and toast `Prepared agenda brief` shows (L2-016 AC2).
- [ ] Given Approve and Hold, then decisions persist, audit records are written and `All clear` renders (L2-016 AC3).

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
