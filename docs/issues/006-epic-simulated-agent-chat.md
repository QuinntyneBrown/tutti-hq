# 006 — Simulated agent chat, attachments and working folders

**Status:** Open · **Type:** Epic · **Journey:** J02 · **Effort:** 7 days (sum of slices) · **Depends on:** None

## Goal

The operator converses with simulated specialists, attaches files and scopes runs to trusted folders.

## Slices

- [ ] [007 — Simulated agent chat with Recents sync](007-simulated-agent-chat-and-recents.md) · J02
- [ ] [018 — Chat file attachments via picker and drag-and-drop](018-chat-file-attachments.md) · J06
- [ ] [019 — Chat working folder picker and trusted folder guard](019-chat-working-folder-and-trusted-folder-guard.md) · J06

## Notes

- **Architecture (non-negotiable):** .NET 10 ASP.NET Core Web API backend (`backend/`, SQLite via EF Core) + Angular multi-project workspace (`frontend/`) with the dedicated shared components library `projects/tutti-ui` (`@tutti/ui`) and the app `projects/tutti-hq-app`.
- **Single source of truth:** every design system primitive from `docs/design-system/` is implemented once in `@tutti/ui` and imported everywhere; never duplicate components, brand SVGs or tokens in feature views.
- **Scope:** only what is in Magic Patterns (`o23nt8cjBzPcRRCSzVuSa8`); no sign-in/login/auth; agent interactions are deterministic simulations from the .NET `SimulatedAgentEngine` (no LLM/provider keys).
- **UI restraint:** follow [AGENTS.md](../../AGENTS.md) — no meta labels, no filler copy, drag handles instead of steppers, quiet `...` menus.
- **Living journeys:** update [journeys.md](../journeys.md) `Completion %` and `Estimate (days)` on every change.
