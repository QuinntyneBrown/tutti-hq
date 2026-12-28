# 049 — Aggregate and per-project issues viewer

**Status:** Completed · **Type:** Slice · **Journey:** J22 · **Effort:** 1.5 days · **Depends on:** #048
**Epic:** [046 — Projects and Issues Viewer under Life Stack](046-epic-projects-and-issues-viewer.md)

## Goal

Implement the XSS-safe structured Markdown renderer and `IssuesViewerPage` handling both `/life-stack/projects/issues` (aggregate cross-project issues with filters, search, pagination) and `/life-stack/projects/issues/:projectId` (general issue viewer with dependency jumps, linked `docs/**/*.md` reader, and graceful empty state when `!hasViewer`).

## Dependencies

- [048 — 4-level nav rail and Projects workspace](048-projects-nav-rail-and-workspace.md)

## Requirements

- [L2-051](../specs/L2.md#l2-051-markdown-issue-reader-aggregate-and-per-project-issues-viewer) — Markdown issue reader, aggregate, and per-project issues viewer

## Design

- [User journeys](../journeys.md)
- [Design system](../design-system/index.html)

## Definition of done

- [x] 1. L1/L2 requirements confirmed
- [x] 2. `docs/journeys.md` updated at start
- [x] 3. Magic Patterns design confirmed (UI) — N/A (reuses `@tutti/ui` tokens & restraint rules)
- [x] 4. HTML mocks — N/A (reuses shared `components.css`)
- [x] 5. Shared Angular components library reused without inline SVG
- [ ] 6. Detailed design or notes updated (deferred to `#050`)
- [x] 7. Automated unit tests written and passing (`markdown-renderer.spec.ts`, `issues-viewer.page.spec.ts`)
- [x] 8. `docs/journeys.md` updated on completion (`J22` -> `100%`), pushed to `main`
