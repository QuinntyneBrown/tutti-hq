# 041 — Simulated agent chat v2 with starters and turn disclosure

**Status:** Completed · **Type:** Slice · **Journey:** J02 · **Effort:** 1 day · **Depends on:** #032

**Epic:** [031 — Complete Magic Patterns v2 Application Parity](031-epic-magic-patterns-v2-parity.md)

## Goal

Align `Chat` with canonical Magic Patterns v2: 4 seeded `Recents` conversations, empty welcome state with `TuttiHqMark` + active agent heading + 3 clickable quick starters, click-to-expand turn disclosure (`Copy`, deterministic simulated `Retry`, timestamp/folder/files), and `TuttiChatComposerComponent`.

## Dependencies

- [032 — Add @tutti/ui v2 primitives, dialogs, and Undo toasts](032-tutti-ui-v2-components-dialogs-and-undo-toasts.md)

## Requirements

- [L2-006](../specs/L2.md#l2-006-collapsible-recents-conversations-list) — Collapsible Recents Conversations List
- [L2-022](../specs/L2.md#l2-022-agent-selection-conversation-lifecycle-and-message-rendering) — Agent Selection, Conversation Lifecycle, and Message Rendering
- [L2-040](../specs/L2.md#l2-040-deterministic-simulated-specialist-agent-responses-via-net-backend) — Deterministic Simulated Specialist Agent Responses via .NET Backend

## Design

- [User journeys](../journeys.md)
- [Conduct simulated agent chat](../detailed-designs/agent-chat/conduct-simulated-agent-chat/README.md)
- [Chat mock](../mocks/pages/chat/default.html) · [Chat empty mock](../mocks/pages/chat/empty.html)

## Definition of done

- [x] 1. L1/L2 requirements added or updated
- [x] 2. `docs/journeys.md` updated at start (target journey and current estimate)
- [x] 3. Magic Patterns design confirmed (UI)
- [x] 4. HTML mocks match the design (UI)
- [x] 5. Shared Angular components library updated (UI, single source of truth)
- [x] 6. Detailed design or notes updated
- [x] 7. Automated tests written and passing
- [x] 8. `docs/journeys.md` updated on completion (verified `Completion %` and updated `Estimate (days)`), requirement and issue statuses updated, pushed to `main`

## Notes

- Zero external LLM calls. `Retry` regenerates through `.NET` `SimulatedAgentEngine`.
