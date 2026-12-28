# 020 — Agents directory, documents, videos and settings

**Status:** Open · **Type:** Epic · **Journey:** J10 · **Effort:** 5.5 days (sum of slices) · **Depends on:** None

## Goal

The operator manages the specialist roster, browses documents and videos and configures appearance and trusted folders.

## Slices

- [ ] [021 — Specialist agents directory, filters and custom agent creation](021-specialist-agents-directory-and-creation.md) · J10
- [ ] [022 — Settings: appearance and trusted filesystem folders](022-workspace-settings-appearance-and-trusted-folders.md) · J11
- [ ] [023 — Documents library with live search](023-documents-library-and-search.md) · J12
- [ ] [024 — Videos gallery and playback](024-videos-gallery-and-playback.md) · J13

## Notes

- **Architecture (non-negotiable):** .NET 10 ASP.NET Core Web API backend (`backend/`, SQLite via EF Core) + Angular multi-project workspace (`frontend/`) with the dedicated shared components library `projects/tutti-ui` (`@tutti/ui`) and the app `projects/tutti-hq-app`.
- **Single source of truth:** every design system primitive from `docs/design-system/` is implemented once in `@tutti/ui` and imported everywhere; never duplicate components, brand SVGs or tokens in feature views.
- **Scope:** only what is in Magic Patterns (`o23nt8cjBzPcRRCSzVuSa8`); no sign-in/login/auth; agent interactions are deterministic simulations from the .NET `SimulatedAgentEngine` (no LLM/provider keys).
- **UI restraint:** follow [AGENTS.md](../../AGENTS.md) — no meta labels, no filler copy, drag handles instead of steppers, quiet `...` menus.
- **Living journeys:** update [journeys.md](../journeys.md) `Completion %` and `Estimate (days)` on every change.
