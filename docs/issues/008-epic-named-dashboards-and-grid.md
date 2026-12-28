# 008 — Named dashboards, 12-column grid and operational cards

**Status:** Completed · **Type:** Epic · **Journey:** J03, J07–J09 · **Effort:** 10 days (sum of slices) · **Depends on:** None

## Goal

The operator runs daily operations from multiple named dashboards on a Live/Edit 12-column grid with direct drag-to-reorder and drag-to-resize manipulation, FAB card templates, quiet `...` menus, and all eight interactive operational and summary cards.

## Slices

- [x] [009 — Named dashboards: switch, create, rename, delete, set default](009-named-dashboards-management.md) · J07 · 2 d
- [x] [010 — Live/Edit 12-column grid, FAB card templates and card overflow menu](010-dashboard-live-edit-grid-fab-and-card-menu.md) · J08 · 2.5 d
- [x] [011 — Direct drag-to-reorder and drag-to-resize cards](011-dashboard-drag-reorder-and-resize.md) · J08 · 1.5 d
- [x] [012 — Ask Tutti Bot, Meetings and Approvals cards](012-ask-tutti-bot-meetings-and-approvals-cards.md) · J03 · 2 d
- [x] [013 — Scheduled work card: run, pause and resume](013-scheduled-work-card.md) · J03 · 1 d
- [x] [014 — Life Stack pulse, Agents, Telemetry and Note cards](014-pulse-agents-telemetry-and-note-cards.md) · J09 · 1 d

## Notes

- **Architecture (non-negotiable):** `.NET` ASP.NET Core Web API (`backend/`) + Angular multi-project workspace (`frontend/`: `@tutti/ui` library + `tutti-hq-app`).
- **Single source of truth:** All dashboard surfaces (`Tabs`, `SegmentedControl`, `Card`, `Menu`, `Popover`, `Dialog`, `Button`, `Badge`, `Avatar`, `List`, `TextField`, `Textarea`) are imported from `@tutti/ui`; never duplicate components in `tutti-hq-app`.
- **Strict MVP scope:** Only the 3 seeded dashboards (`Daily HQ`, `Consulting Command`, `Photo Side Hustle`) and 8 card templates from Magic Patterns (`o23nt8cjBzPcRRCSzVuSa8`); zero sign-in/auth; deterministic simulated agents only.
- **UI restraint:** Strictly enforce [AGENTS.md](../../AGENTS.md) — zero `"12-col grid"` labels, zero card-count banners, zero column numbers `1..12`, direct drag/resize handles instead of stepper buttons, quiet `...` menus (`opacity: 0` at rest in Live mode).
- **Living journeys:** Update [journeys.md](../journeys.md) `Completion %` and `Estimate (days)` on every change.
