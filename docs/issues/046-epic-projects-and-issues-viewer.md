# 046 — Projects and Issues Viewer under Life Stack

**Status:** In progress · **Type:** Epic · **Journey:** J21 · **Effort:** 4 days · **Depends on:** None

## Goal

Make open-source GitHub projects and their Markdown issues first-class citizens under Life Stack (`Life Stack > Projects > Issues > <Project>`), with aggregate cross-project browsing, per-project general issue viewers, and graceful empty states for repos without an issues viewer yet.

## Child slices

- [x] [047 — Projects domain and issues viewer API](047-projects-domain-and-issues-api.md) (1 day)
- [x] [048 — 4-level nav rail and Projects workspace](048-projects-nav-rail-and-workspace.md) (1 day)
- [x] [049 — Aggregate and per-project issues viewer](049-aggregate-and-project-issues-viewer.md) (1.5 days)
- [ ] [050 — Projects and issues E2E audit, docs, and close epic](050-projects-and-issues-e2e-audit-and-close-epic.md) (0.5 days)

## Requirements

- [L2-050](../specs/L2.md#l2-050-projects-catalog-persistence-and-crud-api) — Projects catalog persistence and CRUD API
- [L2-051](../specs/L2.md#l2-051-markdown-issue-reader-aggregate-and-per-project-issues-viewer) — Markdown issue reader, aggregate, and per-project issues viewer

## Design

- [User journeys](../journeys.md)
- [L1 requirements](../specs/L1.md)

## Definition of done

- [x] 1. L1/L2 requirements (`L1-018`, `L2-050`, `L2-051`) added
- [x] 2. `docs/journeys.md` updated with `J21` and `J22`
- [ ] 3. All child slices (`#047`–`#050`) completed, verified, and pushed to `main`
- [ ] 4. Live local deployment (`https://tutti-hq.local`) verified serving Projects and Issues endpoints
