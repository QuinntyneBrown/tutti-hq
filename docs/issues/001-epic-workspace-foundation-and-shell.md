# 001 — Workspace foundation and shell

**Status:** Open · **Type:** Epic · **Journey:** J01 · **Effort:** 9 days (sum of slices) · **Depends on:** None

## Goal

The operator opens Tutti HQ directly as QB into a themed, navigable workspace shell backed by a seeded .NET API.

## Slices

- [ ] [002 — Scaffold .NET solution and Angular workspace with @tutti/ui library](002-scaffold-dotnet-and-angular-workspaces.md) · J01
- [ ] [003 — Workspace API, Magic Patterns seed, ProblemDetails and audit log](003-workspace-api-seed-and-observability.md) · J01
- [ ] [004 — @tutti/ui tokens, brand vector components and theme service](004-tutti-ui-tokens-brand-and-theme.md) · J01
- [ ] [005 — Workspace shell: top bar, navigation rail, Recents, toasts and state frame](005-workspace-shell-nav-recents-and-toasts.md) · J01

## Notes

- **Architecture (non-negotiable):** .NET 10 ASP.NET Core Web API backend (`backend/`, SQLite via EF Core) + Angular multi-project workspace (`frontend/`) with the dedicated shared components library `projects/tutti-ui` (`@tutti/ui`) and the app `projects/tutti-hq-app`.
- **Single source of truth:** every design system primitive from `docs/design-system/` is implemented once in `@tutti/ui` and imported everywhere; never duplicate components, brand SVGs or tokens in feature views.
- **Scope:** only what is in Magic Patterns (`o23nt8cjBzPcRRCSzVuSa8`); no sign-in/login/auth; agent interactions are deterministic simulations from the .NET `SimulatedAgentEngine` (no LLM/provider keys).
- **UI restraint:** follow [AGENTS.md](../../AGENTS.md) — no meta labels, no filler copy, drag handles instead of steppers, quiet `...` menus.
- **Living journeys:** update [journeys.md](../journeys.md) `Completion %` and `Estimate (days)` on every change.
