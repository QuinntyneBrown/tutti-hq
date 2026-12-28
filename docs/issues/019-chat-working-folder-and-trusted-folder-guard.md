# 019 — Chat working folder picker and trusted folder guard

**Status:** Open · **Type:** Slice · **Journey:** J06 · **Effort:** 2 days · **Depends on:** #018

## Goal

The operator binds a trusted local folder to a conversation; the backend canonicalizes paths and rejects anything outside the allowlist.

## Dependencies

- [018 — Chat file attachments via picker and drag-and-drop](018-chat-file-attachments.md)
- Parent epic: [006 — Simulated agent chat, attachments and working folders](006-epic-simulated-agent-chat.md)

## Requirements

- [L2-024](../specs/L2.md#l2-024-local-filesystem-working-folder-attachment-in-chat) — Local Filesystem Working Folder Attachment in Chat
- [L2-033](../specs/L2.md#l2-033-local-filesystem-allowlist-and-path-traversal-prevention) — Local Filesystem Allowlist and Path Traversal Prevention
- [L2-039](../specs/L2.md#l2-039-operational-observability-and-audit-logging) — Operational Observability and Audit Logging
- [L2-040](../specs/L2.md#l2-040-deterministic-simulated-specialist-agent-responses-via-net-backend) — Deterministic Simulated Specialist Agent Responses via .NET Backend

## Design

- [Magic Patterns file](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8) · [Design index](../designs.md) · [User journeys](../journeys.md)
- [Attach files and local folder design](../detailed-designs/agent-chat/attach-files-and-local-folder/README.md)
- [Folder picker mock](../mocks/dialogs/folder-picker/default.html)
- [Popover](../design-system/components/popover.html)
- [AGENTS.md UI restraint](../../AGENTS.md)

## Acceptance tests (ATDD)

Write these first as failing tests tagged `// Traces to: L2-XXX` (xUnit for the API, Vitest for `@tutti/ui`, Playwright for end-to-end).

- [ ] Given Add folder, then trusted folders show as presets plus a custom path input (L2-024 AC1).
- [ ] Given `C:\projects\tutti-hq`, then the chip and toast `Working folder set: C:\projects\tutti-hq` show (L2-024 AC2).
- [ ] Given an empty, relative or untrusted path, then an inline error shows and the folder is unchanged (L2-024 AC3).
- [ ] Given chip removal, then later messages have no folder (L2-024 AC4).
- [ ] Given `C:\projects\tutti-hq\..\..\Windows\System32`, then the API returns 403 and audits it (L2-033 AC1).
- [ ] Given a removed trusted folder, then folder-scoped sends return 403 (L2-033 AC3).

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
