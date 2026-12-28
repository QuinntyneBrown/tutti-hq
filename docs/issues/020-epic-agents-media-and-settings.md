# 020 — Agents directory, documents, videos and settings

**Status:** Completed · **Type:** Epic · **Journey:** J10–J13 · **Effort:** 5.5 days (sum of slices) · **Depends on:** None

## Goal

The operator manages the specialist agents roster (filtering and creating custom agents), configures appearance and trusted filesystem folders in Settings, searches the Documents library live, and browses/plays workspace Videos.

## Slices

- [x] [021 — Specialist agents directory, filters and custom agent creation](021-specialist-agents-directory-and-creation.md) · J10 · 2 d
- [x] [022 — Settings: appearance and trusted filesystem folders](022-workspace-settings-appearance-and-trusted-folders.md) · J11 · 1.5 d
- [x] [023 — Documents library with live search](023-documents-library-and-search.md) · J12 · 1 d
- [x] [024 — Videos gallery and playback](024-videos-gallery-and-playback.md) · J13 · 1 d

## Notes

- **Architecture (non-negotiable):** `.NET` ASP.NET Core Web API (`backend/`) + Angular multi-project workspace (`frontend/`: `@tutti/ui` library + `tutti-hq-app`).
- **Single source of truth:** All directory, media, and settings views compose `@tutti/ui` components (`Card`, `Avatar`, `Badge`, `Chip`, `List`, `Pagination`, `Switch`, `TextField`, `FormField`, `FormLayout`, `Button`, `EmptyState`, `Toast`) with zero duplication.
- **Strict MVP scope:** Strictly the Magic Patterns `Agents`, `Settings`, `Documents`, and `Videos` views (`o23nt8cjBzPcRRCSzVuSa8`); zero sign-in/auth; deterministic simulated agents only.
- **UI restraint:** Follow [AGENTS.md](../../AGENTS.md) — calm scannable surfaces, single-click recovery on empty/no-results states, monospace metadata, zero filler copy.
- **Living journeys:** Update [journeys.md](../journeys.md) `Completion %` and `Estimate (days)` on every change.
