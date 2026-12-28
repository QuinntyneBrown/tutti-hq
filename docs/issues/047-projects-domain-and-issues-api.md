# 047 — Projects domain and issues viewer API

**Status:** Completed · **Type:** Slice · **Journey:** J21 · **Effort:** 1 day · **Depends on:** #045
**Epic:** [046 — Projects and Issues Viewer under Life Stack](046-epic-projects-and-issues-viewer.md)

## Goal

Add the `Project` EF Core entity, idempotent 8-project catalog and `projects` Life Area migration, dual-format `ProjectIssueReader` Markdown parser (inline `·` and multi-line `tutti-bot` headers), strict path-contained `/api/projects/{id}/doc` reader, and `/api/projects/**` REST endpoints.

## Dependencies

- [045 — Videos v2 chapters playback and full E2E verification](045-videos-v2-chapters-playback-and-e2e-verification.md)

## Requirements

- [L2-050](../specs/L2.md#l2-050-projects-catalog-persistence-and-crud-api) — Projects catalog persistence and CRUD API
- [L2-051](../specs/L2.md#l2-051-markdown-issue-reader-aggregate-and-per-project-issues-viewer) — Markdown issue reader, aggregate, and per-project issues viewer

## Design

- [User journeys](../journeys.md)
- [API contract](../detailed-designs/api-contract.md)

## Definition of done

- [x] 1. L1/L2 requirements added or updated (`L1-018`, `L2-050`, `L2-051`)
- [x] 2. `docs/journeys.md` updated at start (`J21`, `J22`)
- [ ] 3. Magic Patterns design confirmed (UI) — N/A (backend API slice)
- [ ] 4. HTML mocks match the design (UI) — N/A (backend API slice)
- [ ] 5. Shared Angular components library updated — N/A (backend API slice)
- [ ] 6. Detailed design or notes updated (deferred to `#050`)
- [x] 7. Automated tests written and passing (`ProjectsAndIssuesApiTests`, 8 Life Areas)
- [x] 8. `docs/journeys.md` updated on completion, issue status updated, pushed to `main`

## Notes

Supports `TUTTI_PROJECTS_ROOT` environment override for deterministic isolated testing.
