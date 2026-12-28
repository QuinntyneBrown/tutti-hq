# 015 — Life Stack domains and Wife and Kids family workspaces

**Status:** Open · **Type:** Epic · **Journey:** J04 · **Effort:** 4.5 days (sum of slices) · **Depends on:** None

## Goal

The operator manages seven life domains and per-member family workspaces with priorities and agent prompts.

## Slices

- [ ] [016 — Life Stack overview, domain detail and interactive priorities](016-life-stack-overview-and-domain-priorities.md) · J04
- [ ] [017 — Wife and Kids nested family member workspaces](017-wife-and-kids-family-member-workspaces.md) · J05

## Notes

- **Architecture (non-negotiable):** .NET 10 ASP.NET Core Web API backend (`backend/`, SQLite via EF Core) + Angular multi-project workspace (`frontend/`) with the dedicated shared components library `projects/tutti-ui` (`@tutti/ui`) and the app `projects/tutti-hq-app`.
- **Single source of truth:** every design system primitive from `docs/design-system/` is implemented once in `@tutti/ui` and imported everywhere; never duplicate components, brand SVGs or tokens in feature views.
- **Scope:** only what is in Magic Patterns (`o23nt8cjBzPcRRCSzVuSa8`); no sign-in/login/auth; agent interactions are deterministic simulations from the .NET `SimulatedAgentEngine` (no LLM/provider keys).
- **UI restraint:** follow [AGENTS.md](../../AGENTS.md) — no meta labels, no filler copy, drag handles instead of steppers, quiet `...` menus.
- **Living journeys:** update [journeys.md](../journeys.md) `Completion %` and `Estimate (days)` on every change.
