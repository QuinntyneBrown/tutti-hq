# 007 — Simulated agent chat with Recents sync

**Status:** Completed · **Type:** Slice · **Journey:** J02 · **Effort:** 3 days · **Depends on:** #005

**Epic:** [006 — Simulated agent chat, attachments and working folders](006-epic-simulated-agent-chat.md)

## Goal

The operator selects any specialist agent, conducts multi-turn conversations powered by deterministic persona-consistent replies from the `.NET` `SimulatedAgentEngine`, resets via `New chat`, and sees conversations persist and prepend live to `Recents`.

## Dependencies

- [005 — Workspace shell: top bar, navigation rail, Recents, toasts and state frame](005-workspace-shell-nav-recents-and-toasts.md)

## Requirements

- [L2-022](../specs/L2.md#l2-022-agent-selection-conversation-lifecycle-and-message-rendering) — Agent Selection, Conversation Lifecycle, and Message Rendering
- [L2-040](../specs/L2.md#l2-040-deterministic-simulated-specialist-agent-responses-via-net-backend) — Deterministic Simulated Specialist Agent Responses via .NET Backend
- [L2-006](../specs/L2.md#l2-006-collapsible-recents-conversations-list) — Collapsible Recents Conversations List
- [L2-032](../specs/L2.md#l2-032-input-validation-output-encoding-and-file-upload-hardening) — Input Validation, Output Encoding, and File Upload Hardening
- [L2-036](../specs/L2.md#l2-036-filtering-search-and-workspace-data-scalability) — Filtering, Search, and Workspace Data Scalability
- [L2-037](../specs/L2.md#l2-037-state-persistence-and-loading-empty-and-error-states) — State Persistence and Loading, Empty, and Error States

## Design

- **Magic Patterns:** [Tutti HQ Dashboard](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=mnzP8htErNoFPXX9Kikn6J) · [Design index](../designs.md) · [User journeys](../journeys.md)
- **Detailed design:** [Conduct simulated agent chat](../detailed-designs/agent-chat/conduct-simulated-agent-chat/README.md)
- **HTML mocks:** [Chat default](../mocks/pages/chat/default.html) · [Chat empty](../mocks/pages/chat/empty.html) · [Chat loading](../mocks/pages/chat/loading.html) · [Chat error](../mocks/pages/chat/error.html)
- **Design system tokens:** [tokens.css](../design-system/tokens/tokens.css) · [tokens.json](../design-system/tokens/tokens.json) (`--color-agent-*`, `--font-family-mono`, `--color-bg-surface`, `--color-bg-subtle`, `--color-accent`)
- **Library components imported from `@tutti/ui`:** [Brand mark](../design-system/components/brand-mark.html) · [Avatar](../design-system/components/avatar.html) · [Select](../design-system/components/select.html) · [Textarea](../design-system/components/textarea.html) · [Button](../design-system/components/button.html) · [Empty state](../design-system/components/empty-state.html) · [Skeleton](../design-system/components/skeleton.html) · [Inline message](../design-system/components/inline-message.html) · [Toast](../design-system/components/toast.html)
- **Patterns & foundations:** [Empty and error states](../design-system/patterns/empty-and-error-states.html) · [Feedback and loading](../design-system/patterns/feedback-and-loading.html) · [Content and tone](../design-system/patterns/content-and-tone.html) · [Typography](../design-system/foundations/typography.html)
- **UI restraint:** [AGENTS.md](../../AGENTS.md) — uncluttered centered `max-w-3xl` chat column, simple `"What are we working on?"` empty state, accessible `<select aria-label="Choose agent">` without explanatory subtitles.

## Acceptance tests (ATDD)

Write these first as failing tests tagged `// Traces to: L2-XXX` (xUnit for the API, Vitest for `@tutti/ui`, Playwright for end-to-end).

- [x] Given `Chat` opens with no active conversation, then `TuttiHqMark` and `"What are we working on?"` render above the composer (`L2-022` AC1).
- [x] Given the operator types a message and presses `Ctrl+Enter` / `Cmd+Enter` (or clicks `Send`), then the user bubble and a deterministic simulated agent reply (with agent name and `JetBrains Mono` timestamp) append, the composer resets, and `Recents` prepends the conversation with `"Just now"` (`L2-022` AC2, `L2-006` AC2).
- [x] Given both composer textarea and attached files are empty, then `Send` is `disabled` and submitting sends no empty message (`L2-022` AC3).
- [x] Given each of the 8 seeded specialists (`Tutti Bot`, `Atlas`, `Luma`, `Clara`, `Nora`, `Penn`, `Vera`, `Milo`), when messaged with external network egress disabled, then the `.NET` `SimulatedAgentEngine` returns HTTP `200 OK` with a deterministic persona-consistent reply and persists both messages (`L2-040` AC1).
- [x] Given a `Recents` entry is clicked, then `Chat` opens that conversation with its message history and agent restored and highlights that `Recents` entry (`L2-006` AC1).
- [x] Given a message exceeding `32,000` characters or containing `<script>alert(1)</script>`, then over-limit returns HTTP `400 Bad Request` with field errors and HTML renders strictly as escaped text (`L2-032` AC1, AC3).
- [x] Given 500 conversations exist, when `Recents` renders, then paginated/virtualized rendering completes in `<= 100ms` (`L2-036` AC2).

## Definition of done

Mark steps that do not apply as `N/A — <reason>`.

- [x] 1. L1/L2 requirements added or updated
- [x] 2. `docs/journeys.md` updated at start (target journey `J02` and current estimate)
- [x] 3. Magic Patterns design confirmed (UI)
- [x] 4. HTML mocks match the design (UI)
- [x] 5. Shared Angular components library (`@tutti/ui`) consumed exclusively (zero duplicated primitives in `tutti-hq-app`)
- [x] 6. Detailed design or notes updated
- [x] 7. Automated tests written and passing
- [x] 8. `docs/journeys.md` updated on completion (verified `Completion %` and updated `Estimate (days)`), requirement and issue statuses updated, pushed to `main`

## Notes

- **Architecture (non-negotiable):** `.NET` `SimulatedAgentEngine` in `TuttiHq.Application` + SQLite persistence in `TuttiHq.Infrastructure`; Angular `Chat` feature composes `@tutti/ui` primitives exclusively.
- **Scope:** Strictly Magic Patterns (`o23nt8cjBzPcRRCSzVuSa8`); zero sign-in/login/auth; deterministic simulated replies only (no external LLM calls or keys).
- **Living journeys:** Update [journeys.md](../journeys.md) `Completion %` and `Estimate (days)` on every change.
