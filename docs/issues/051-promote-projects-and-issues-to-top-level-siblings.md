# 051 — Promote Projects and Issues to top-level siblings of Life Stack

**Status:** Completed · **Type:** Slice · **Journey:** J21 · **Effort:** 0.5 days · **Depends on:** #050
**Epic:** [046 — Projects and Issues Viewer under Life Stack](046-epic-projects-and-issues-viewer.md)

## Goal

Promote **Projects** (`/projects`) and **Issues** (`/issues`) to top-level siblings alongside **Life Stack** (`/life-stack`, restored to its 7 life domains), with matching collapsible project children under **both** `Projects` (`/projects/:projectId`) and `Issues` (`/issues/:projectId`), plus a dedicated `ProjectDetailPage` and `Cache-Control: no-cache, no-store, must-revalidate` on SPA fallback HTML.

## Dependencies

- [050 — Projects and issues E2E audit, docs, and close epic](050-projects-and-issues-e2e-audit-and-close-epic.md)

## Requirements

- [L2-050](../specs/L2.md#l2-050-projects-catalog-persistence-and-crud-api) — Projects catalog persistence and CRUD API
- [L2-051](../specs/L2.md#l2-051-markdown-issue-reader-aggregate-and-per-project-issues-viewer) — Markdown issue reader, aggregate, and per-project issues viewer

## Design

- [User journeys](../journeys.md)
- [API contract](../detailed-designs/api-contract.md)

## Definition of done

- [x] 1. L1/L2 requirements updated (`L1-002`, `L1-018`, `L2-050`, `L2-051`)
- [x] 2. `docs/journeys.md` updated (`J21`, `J22` sibling placement)
- [x] 3. Magic Patterns design — N/A (reuses `@tutti/ui` tokens & restraint rules)
- [x] 4. `components.css` kept byte-identical across all 3 copies
- [x] 5. Shared Angular components library (`@tutti/ui`) updated for level-2 trailing meta
- [x] 6. Detailed design docs and `api-contract.md` updated
- [x] 7. Automated tests written and passing (backend, unit, Playwright E2E + WCAG 2.2 AA)
- [x] 8. Issue marked Completed, pushed to `main`, deployed and verified live on `https://tutti-hq.local`
