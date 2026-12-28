# 007 — Simulated agent chat with Recents sync

**Status:** Open · **Type:** Slice · **Journey:** J02 · **Effort:** 3 days · **Depends on:** #005

## Goal

The operator picks any agent, sends messages and receives deterministic persona-consistent replies from the .NET simulator; conversations persist and surface at the top of Recents.

## Dependencies

- [005 — Workspace shell: top bar, navigation rail, Recents, toasts and state frame](005-workspace-shell-nav-recents-and-toasts.md)
- Parent epic: [006 — Simulated agent chat, attachments and working folders](006-epic-simulated-agent-chat.md)

## Requirements

- [L2-022](../specs/L2.md#l2-022-agent-selection-conversation-lifecycle-and-message-rendering) — Agent Selection, Conversation Lifecycle, and Message Rendering
- [L2-040](../specs/L2.md#l2-040-deterministic-simulated-specialist-agent-responses-via-net-backend) — Deterministic Simulated Specialist Agent Responses via .NET Backend
- [L2-006](../specs/L2.md#l2-006-collapsible-recents-conversations-list) — Collapsible Recents Conversations List
- [L2-032](../specs/L2.md#l2-032-input-validation-output-encoding-and-file-upload-hardening) — Input Validation, Output Encoding, and File Upload Hardening
- [L2-036](../specs/L2.md#l2-036-filtering-search-and-workspace-data-scalability) — Filtering, Search, and Workspace Data Scalability

## Design

- [Magic Patterns file](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8) · [Design index](../designs.md) · [User journeys](../journeys.md)
- [Conduct simulated agent chat design](../detailed-designs/agent-chat/conduct-simulated-agent-chat/README.md)
- [Chat mocks](../mocks/pages/chat/default.html)
- [Select](../design-system/components/select.html)
- [Textarea](../design-system/components/textarea.html)
- [AGENTS.md UI restraint](../../AGENTS.md)

## Acceptance tests (ATDD)

Write these first as failing tests tagged `// Traces to: L2-XXX` (xUnit for the API, Vitest for `@tutti/ui`, Playwright for end-to-end).

- [ ] Given Chat with no conversation, then `What are we working on?` renders with the mark (L2-022 AC1).
- [ ] Given a message and Ctrl+Enter, then the user bubble and a deterministic agent reply with name and mono timestamp append and Recents updates with `Just now` (L2-022 AC2, L2-006 AC2).
- [ ] Given empty composer and no files, then Send is disabled (L2-022 AC3).
- [ ] Given each of the 8 seeded specialists, when messaged, then the reply references its role and both messages persist (L2-040 AC1).
- [ ] Given a Recents entry is clicked, then Chat opens that conversation with its agent selected and the entry highlighted (L2-006 AC1).
- [ ] Given a message > 32,000 chars, then the API returns 400 with field errors (L2-032 AC3).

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
