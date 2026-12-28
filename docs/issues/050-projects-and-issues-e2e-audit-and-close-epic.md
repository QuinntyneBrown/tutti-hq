# 050 — Projects and issues E2E audit, docs, and close epic

**Status:** Completed · **Type:** Slice · **Journey:** J22 · **Effort:** 0.5 days · **Depends on:** #049
**Epic:** [046 — Projects and Issues Viewer under Life Stack](046-epic-projects-and-issues-viewer.md)

## Goal

Update `api-contract.md` and add detailed design documentation, expand Playwright E2E and WCAG 2.2 AA audits for all new Projects and Issues routes in Paper Light & Night Dark (`XS`–`XL`), close Epic `#046`, verify all tests pass, push to `main`, and deploy locally to `https://tutti-hq.local`.

## Dependencies

- [049 — Aggregate and per-project issues viewer](049-aggregate-and-project-issues-viewer.md)

## Requirements

- [L2-050](../specs/L2.md#l2-050-projects-catalog-persistence-and-crud-api) — Projects catalog persistence and CRUD API
- [L2-051](../specs/L2.md#l2-051-markdown-issue-reader-aggregate-and-per-project-issues-viewer) — Markdown issue reader, aggregate, and per-project issues viewer

## Design

- [User journeys](../journeys.md)
- [API contract](../detailed-designs/api-contract.md)

## Definition of done

- [x] 1. L1/L2 requirements verified
- [x] 2. `docs/journeys.md` verified (all 22 journeys `100% | 0`, strictly table-only)
- [x] 3. Magic Patterns design — N/A
- [x] 4. Stylesheets verified byte-identical across all 3 copies
- [x] 5. Shared Angular components library verified
- [x] 6. Detailed design docs and `api-contract.md` updated
- [x] 7. Full `npm test`, `npm run build`, `npm run test:ui`, `dotnet test`, and Playwright E2E passing
- [x] 8. Epic `#046` marked Completed, pushed to `main`, deployed and verified live on `https://tutti-hq.local`
