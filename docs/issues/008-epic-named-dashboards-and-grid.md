# 008 — Named dashboards, 12-column grid and operational cards

**Status:** Open · **Type:** Epic · **Journey:** J03 · **Effort:** 10 days (sum of slices) · **Depends on:** None

## Goal

The operator runs the day from named dashboards with an editable 12-column grid of operational cards.

## Slices

- [ ] [009 — Named dashboards: switch, create, rename, delete, set default](009-named-dashboards-management.md) · J07
- [ ] [010 — Live/Edit 12-column grid, FAB card templates and card overflow menu](010-dashboard-live-edit-grid-fab-and-card-menu.md) · J08
- [ ] [011 — Direct drag-to-reorder and drag-to-resize cards](011-dashboard-drag-reorder-and-resize.md) · J08
- [ ] [012 — Ask Tutti Bot, Meetings and Approvals cards](012-ask-tutti-bot-meetings-and-approvals-cards.md) · J03
- [ ] [013 — Scheduled work card: run, pause and resume](013-scheduled-work-card.md) · J03
- [ ] [014 — Life Stack pulse, Agents, Telemetry and Note cards](014-pulse-agents-telemetry-and-note-cards.md) · J09

## Notes

- **Architecture (non-negotiable):** .NET 10 ASP.NET Core Web API backend (`backend/`, SQLite via EF Core) + Angular multi-project workspace (`frontend/`) with the dedicated shared components library `projects/tutti-ui` (`@tutti/ui`) and the app `projects/tutti-hq-app`.
- **Single source of truth:** every design system primitive from `docs/design-system/` is implemented once in `@tutti/ui` and imported everywhere; never duplicate components, brand SVGs or tokens in feature views.
- **Scope:** only what is in Magic Patterns (`o23nt8cjBzPcRRCSzVuSa8`); no sign-in/login/auth; agent interactions are deterministic simulations from the .NET `SimulatedAgentEngine` (no LLM/provider keys).
- **UI restraint:** follow [AGENTS.md](../../AGENTS.md) — no meta labels, no filler copy, drag handles instead of steppers, quiet `...` menus.
- **Living journeys:** update [journeys.md](../journeys.md) `Completion %` and `Estimate (days)` on every change.
