# 001 — Workspace foundation and shell

**Status:** Completed · **Type:** Epic · **Journey:** J01 · **Effort:** 10 days (sum of slices) · **Depends on:** None

## Goal

The operator opens Tutti HQ directly as QB into a Paper/Night-themed, WCAG 2.2 AA navigable workspace shell powered by the `@tutti/ui` shared components library and backed by a seeded .NET ASP.NET Core Web API.

## Slices

- [x] [002 — Scaffold .NET solution and Angular workspace with @tutti/ui library](002-scaffold-dotnet-and-angular-workspaces.md) · J01 · 1.5 d
- [x] [003 — Workspace API, Magic Patterns seed, ProblemDetails and audit log](003-workspace-api-seed-and-observability.md) · J01 · 2.5 d
- [x] [004 — @tutti/ui tokens, brand vectors, theme service and core primitives](004-tutti-ui-tokens-brand-and-theme.md) · J01 · 3 d
- [x] [005 — Workspace shell: top bar, navigation rail, Recents, toasts and state frame](005-workspace-shell-nav-recents-and-toasts.md) · J01 · 3 d

## Notes

- **Architecture (non-negotiable):** .NET ASP.NET Core Web API backend (`backend/`, SQLite via EF Core) + Angular multi-project workspace (`frontend/`) with the dedicated shared components library `projects/tutti-ui` (`@tutti/ui`) and the main app `projects/tutti-hq-app`.
- **Single source of truth:** All design system primitives from [docs/design-system/](../design-system/index.html) are implemented once in `@tutti/ui` (slices `#004` and `#005`, plus `FileUpload` in `#018`) before feature screens consume them; never duplicate components, brand SVGs, or tokens in `tutti-hq-app`.
- **Strict MVP scope:** Only what is in Magic Patterns ([o23nt8cjBzPcRRCSzVuSa8](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8)); zero sign-in, login, registration, password-reset, or authentication flows; deterministic simulated agent interactions via `.NET` `SimulatedAgentEngine` (no live LLM/provider keys).
- **UI restraint:** Enforce [AGENTS.md](../../AGENTS.md) across all surfaces — no redundant meta labels, no filler copy, direct drag handles instead of steppers, quiet `...` overflow menus.
- **Living journeys:** Update [journeys.md](../journeys.md) (`Completion %` and `Estimate (days)`) on every change.
