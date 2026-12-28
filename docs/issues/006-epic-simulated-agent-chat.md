# 006 — Simulated agent chat, attachments and working folders

**Status:** Completed · **Type:** Epic · **Journey:** J02, J06 · **Effort:** 7 days (sum of slices) · **Depends on:** None

## Goal

The operator converses with deterministic simulated specialist agents via the `.NET` `SimulatedAgentEngine`, syncs conversations to `Recents`, attaches files via picker or full-canvas drag-and-drop, and binds allowlisted local working folders enforced by `TrustedFolderGuard`.

## Slices

- [x] [007 — Simulated agent chat with Recents sync](007-simulated-agent-chat-and-recents.md) · J02 · 3 d
- [x] [018 — Chat file attachments via picker and drag-and-drop](018-chat-file-attachments.md) · J06 · 2 d
- [x] [019 — Chat working folder picker and trusted folder guard](019-chat-working-folder-and-trusted-folder-guard.md) · J06 · 2 d

## Notes

- **Architecture (non-negotiable):** `.NET` ASP.NET Core Web API (`backend/`, `SimulatedAgentEngine`, `TrustedFolderGuard`) + Angular multi-project workspace (`frontend/`: `@tutti/ui` library + `tutti-hq-app`).
- **Single source of truth:** All chat UI primitives (`Select`, `Textarea`, `Button`, `Avatar`, `Chip`, `Popover`, `FileUpload`, `TuttiHqMark`) are imported from `@tutti/ui`; never duplicate components or tokens in `tutti-hq-app`.
- **Strict MVP scope:** Only what is in Magic Patterns (`o23nt8cjBzPcRRCSzVuSa8`); zero sign-in/login/auth; deterministic simulated agent replies for all 8 specialists + custom agents with zero external LLM/provider calls.
- **UI restraint:** Follow [AGENTS.md](../../AGENTS.md) — uncluttered welcome state (`"What are we working on?"`), quiet agent selector, zero filler copy.
- **Living journeys:** Update [journeys.md](../journeys.md) `Completion %` and `Estimate (days)` on every change.
