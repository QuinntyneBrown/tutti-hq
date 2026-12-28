# 034 — Wife and Kids Shared Family Week and Olivia/Makayla trackers

**Status:** Completed · **Type:** Slice · **Journey:** J05 · **Effort:** 1.5 days · **Depends on:** #033

**Epic:** [031 — Complete Magic Patterns v2 Application Parity](031-epic-magic-patterns-v2-parity.md)

## Goal

Upgrade `/life-stack/wife-and-kids` with the 3-member switcher and paginated `Shared Family Week` disclosure tracker (`All`/`Lessons`/`Together`, `+ Add`), and upgrade Olivia Brown (`10`) and Makayla Brown (`6`) with compact weekly-rhythm heroes, grade/sizes metadata, and filterable 5-row paginated `All`/`Lessons`/`School`/`Gear` trackers.

## Dependencies

- [033 — Metric-first Life Stack overview, live KPIs, and domain entries API](033-life-stack-metric-overview-and-entries-api.md)

## Requirements

- [L2-020](../specs/L2.md#l2-020-nested-family-members-navigation-under-wife-and-kids) — Nested Family Members Navigation under Wife and Kids
- [L2-021](../specs/L2.md#l2-021-individual-family-member-workspace) — Individual Family Member Workspace
- [L2-038](../specs/L2.md#l2-038-wcag-22-aa-accessibility-in-light-and-dark-themes) — WCAG 2.2 AA Accessibility in Light and Dark Themes

## Design

- [User journeys](../journeys.md)
- [Manage family member workspaces](../detailed-designs/life-stack/manage-family-member-workspaces/README.md)
- [Wife and Kids mock](../mocks/pages/wife-and-kids/default.html) · [Olivia mock](../mocks/pages/family-member/olivia.html) · [Makayla mock](../mocks/pages/family-member/makayla.html)

## Definition of done

- [x] 1. L1/L2 requirements added or updated
- [x] 2. `docs/journeys.md` updated at start (target journey and current estimate)
- [x] 3. Magic Patterns design confirmed (UI)
- [x] 4. HTML mocks match the design (UI)
- [x] 5. Shared Angular components library updated (UI, single source of truth)
- [x] 6. Detailed design or notes updated
- [x] 7. Automated tests written and passing
- [x] 8. `docs/journeys.md` updated on completion (verified `Completion %` and updated `Estimate (days)`), requirement and issue statuses updated, pushed to `main`

## Notes

- Leaves Vanessa Brown's DueQ ledger and Oggio outings intact. Zero dedicated agent/chat UI.
