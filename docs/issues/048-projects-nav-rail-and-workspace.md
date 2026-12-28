# 048 — 4-level nav rail and Projects workspace

**Status:** Completed · **Type:** Slice · **Journey:** J21 · **Effort:** 1 day · **Depends on:** #047
**Epic:** [046 — Projects and Issues Viewer under Life Stack](046-epic-projects-and-issues-viewer.md)

## Goal

Upgrade `@tutti/ui` `TuttiNavRailComponent` to support 4 collapsible levels (`Life Stack > Projects > Issues > <Project>`), sync `components.css` byte-identically, add `git-branch` and `list-checks` icons, and build the first-class `Projects` workspace under `/life-stack/projects` with full CRUD.

## Dependencies

- [047 — Projects domain and issues viewer API](047-projects-domain-and-issues-api.md)

## Requirements

- [L2-050](../specs/L2.md#l2-050-projects-catalog-persistence-and-crud-api) — Projects catalog persistence and CRUD API
- [L2-047](../specs/L2.md#l2-047-extracted-design-system-and-token-parity) — Byte-identical stylesheet sync

## Design

- [User journeys](../journeys.md)
- [Design system](../design-system/index.html)

## Definition of done

- [x] 1. L1/L2 requirements confirmed
- [x] 2. `docs/journeys.md` updated at start
- [x] 3. Magic Patterns design confirmed (UI) — N/A (reuses `@tutti/ui` tokens & restraint rules)
- [x] 4. HTML mocks stylesheet kept byte-identical (`components.css`)
- [x] 5. Shared Angular components library (`@tutti/ui`) updated
- [ ] 6. Detailed design or notes updated (deferred to `#050`)
- [x] 7. Automated unit tests written and passing
- [x] 8. `docs/journeys.md` updated on completion (`J21` -> `100%`), pushed to `main`
