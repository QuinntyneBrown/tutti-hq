# 018 — Chat file attachments via picker and drag-and-drop

**Status:** Open · **Type:** Slice · **Journey:** J06 · **Effort:** 2 days · **Depends on:** #007

## Goal

The operator attaches multiple files by picker or full-canvas drop, sees classified chips with sizes, and unsafe files are rejected.

## Dependencies

- [007 — Simulated agent chat with Recents sync](007-simulated-agent-chat-and-recents.md)
- Parent epic: [006 — Simulated agent chat, attachments and working folders](006-epic-simulated-agent-chat.md)

## Requirements

- [L2-023](../specs/L2.md#l2-023-file-attachments-via-picker-and-full-canvas-drag-and-drop) — File Attachments via Picker and Full-Canvas Drag-and-Drop
- [L2-032](../specs/L2.md#l2-032-input-validation-output-encoding-and-file-upload-hardening) — Input Validation, Output Encoding, and File Upload Hardening
- [L2-040](../specs/L2.md#l2-040-deterministic-simulated-specialist-agent-responses-via-net-backend) — Deterministic Simulated Specialist Agent Responses via .NET Backend

## Design

- [Magic Patterns file](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8) · [Design index](../designs.md) · [User journeys](../journeys.md)
- [Attach files and local folder design](../detailed-designs/agent-chat/attach-files-and-local-folder/README.md)
- [Chat drag-drop mock](../mocks/pages/chat/drag-drop.html)
- [File upload](../design-system/components/file-upload.html)
- [Chip](../design-system/components/chip.html)
- [AGENTS.md UI restraint](../../AGENTS.md)

## Acceptance tests (ATDD)

Write these first as failing tests tagged `// Traces to: L2-XXX` (xUnit for the API, Vitest for `@tutti/ui`, Playwright for end-to-end).

- [ ] Given files dragged over the canvas, then `Drop files to attach` shows and dismisses on drop/leave (L2-023 AC1).
- [ ] Given `architecture-notes.md` and `studio-select.jpg`, then code and image chips with sizes show and Send enables (L2-023 AC2).
- [ ] Given remove on one chip, then only that file is removed (L2-023 AC3).
- [ ] Given `.exe` or >25 MB, then it is rejected inline and the API returns 400 (L2-032 AC2).
- [ ] Given files are sent, then the simulated reply acknowledges their count and names (L2-040 AC2).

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
