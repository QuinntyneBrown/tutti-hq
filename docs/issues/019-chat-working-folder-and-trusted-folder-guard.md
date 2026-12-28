# 019 — Chat working folder picker and trusted folder guard

**Status:** Completed · **Type:** Slice · **Journey:** J06 · **Effort:** 2 days · **Depends on:** #018

**Epic:** [006 — Simulated agent chat, attachments and working folders](006-epic-simulated-agent-chat.md)

## Goal

The operator binds an allowlisted local filesystem folder to a `Chat` conversation from the `Add folder` popover (synchronized with `Settings` trusted folders), while `.NET` `TrustedFolderGuard` canonicalizes paths, rejects traversal/symlink/unallowlisted paths with HTTP `403`, and logs structured audit and execution telemetry.

## Dependencies

- [018 — Chat file attachments via picker and drag-and-drop](018-chat-file-attachments.md)

## Requirements

- [L2-024](../specs/L2.md#l2-024-local-filesystem-working-folder-attachment-in-chat) — Local Filesystem Working Folder Attachment in Chat
- [L2-033](../specs/L2.md#l2-033-local-filesystem-allowlist-and-path-traversal-prevention) — Local Filesystem Allowlist and Path Traversal Prevention
- [L2-039](../specs/L2.md#l2-039-operational-observability-and-audit-logging) — Operational Observability and Audit Logging
- [L2-040](../specs/L2.md#l2-040-deterministic-simulated-specialist-agent-responses-via-net-backend) — Deterministic Simulated Specialist Agent Responses via .NET Backend

## Design

- **Magic Patterns:** [Tutti HQ Dashboard](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=mnzP8htErNoFPXX9Kikn6J) · [Design index](../designs.md) · [User journeys](../journeys.md)
- **Detailed design:** [Attach files and local folder](../detailed-designs/agent-chat/attach-files-and-local-folder/README.md)
- **HTML mocks:** [Folder picker default](../mocks/dialogs/folder-picker/default.html) · [Folder picker busy](../mocks/dialogs/folder-picker/busy.html) · [Folder picker invalid](../mocks/dialogs/folder-picker/invalid.html) · [Chat default](../mocks/pages/chat/default.html)
- **Design system tokens:** [tokens.css](../design-system/tokens/tokens.css) · [tokens.json](../design-system/tokens/tokens.json) (`--font-family-mono`, `--color-bg-surface`, `--color-danger-fg`, `--z-popover`, `--target-min`)
- **Library components imported from `@tutti/ui`:** [Popover](../design-system/components/popover.html) · [Text field](../design-system/components/text-field.html) · [Form field](../design-system/components/form-field.html) · [Inline message](../design-system/components/inline-message.html) · [Chip](../design-system/components/chip.html) · [Button](../design-system/components/button.html) · [Toast](../design-system/components/toast.html)
- **Patterns & foundations:** [Dialogs and overlays](../design-system/patterns/dialogs-and-overlays.html) · [Forms](../design-system/patterns/forms.html) · [Notifications](../design-system/patterns/notifications.html) · [Typography](../design-system/foundations/typography.html)
- **UI restraint:** [AGENTS.md](../../AGENTS.md) — compact inline popover listing monospace trusted folder presets + custom path input, single removable working folder chip (`aria-label="Remove working folder"`), zero explanatory paragraphs.

## Acceptance tests (ATDD)

Write these first as failing tests tagged `// Traces to: L2-XXX` (xUnit for the API, Vitest for `@tutti/ui`, Playwright for end-to-end).

- [x] Given `Add folder` is clicked in the `Chat` composer, then all trusted folders from `Settings` render as selectable presets alongside the custom path input (`Use folder`) (`L2-024` AC1).
- [x] Given `C:\projects\tutti-hq` is selected, then the popover closes, the monospace chip with `aria-label="Remove working folder"` displays, and toast `"Working folder set: C:\projects\tutti-hq"` shows (`L2-024` AC2).
- [x] Given an empty, relative, or non-allowlisted custom path is submitted, then an inline error displays and the active working folder remains unchanged (`L2-024` AC3).
- [x] Given the working folder chip's remove button is activated, then the folder clears and subsequent messages send without a folder binding (`L2-024` AC4).
- [x] Given `C:\projects\tutti-hq\..\..\Windows\System32` or a symlink resolving outside trusted roots is submitted, then `.NET` `TrustedFolderGuard` returns HTTP `403 Forbidden` and logs a security audit event (`L2-033` AC1, AC2, `L2-039` AC1).
- [x] Given a folder removed from `Settings` trusted folders is referenced by an existing conversation, then folder-scoped sends return HTTP `403 Forbidden`; valid folder-scoped runs reference the folder in the simulated reply and emit structured telemetry (agent ID, folder, duration ms, outcome) (`L2-033` AC3, `L2-039` AC2, `L2-040` AC2).

## Definition of done

Mark steps that do not apply as `N/A — <reason>`.

- [x] 1. L1/L2 requirements added or updated
- [x] 2. `docs/journeys.md` updated at start (target journey `J06` and current estimate)
- [x] 3. Magic Patterns design confirmed (UI)
- [x] 4. HTML mocks match the design (UI)
- [x] 5. Shared Angular components library (`@tutti/ui`) consumed exclusively (zero duplicated primitives in `tutti-hq-app`)
- [x] 6. Detailed design or notes updated
- [x] 7. Automated tests written and passing
- [x] 8. `docs/journeys.md` updated on completion (verified `Completion %` and updated `Estimate (days)`), requirement and issue statuses updated, pushed to `main`

## Notes

- **Architecture (non-negotiable):** `.NET` `TrustedFolderGuard` (`Path.GetFullPath` + symlink resolution + OS system directory blocklist) in `TuttiHq.Infrastructure`; Angular folder picker composes `@tutti/ui` `Popover`, `TextField`, and `Chip` exclusively.
- **Scope:** Strictly Magic Patterns (`o23nt8cjBzPcRRCSzVuSa8`); zero sign-in/login/auth; deterministic simulated agents only.
- **Living journeys:** Update [journeys.md](../journeys.md) `Completion %` and `Estimate (days)` on every change.
