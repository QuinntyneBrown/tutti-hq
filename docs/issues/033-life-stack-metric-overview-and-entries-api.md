# 033 — Metric-first Life Stack overview, live KPIs, and domain entries API

**Status:** Completed · **Type:** Slice · **Journey:** J04 · **Effort:** 1.5 days · **Depends on:** #032

**Epic:** [031 — Complete Magic Patterns v2 Application Parity](031-epic-magic-patterns-v2-parity.md)

## Goal

Add idempotent SQLite tables and `.NET` endpoints for Life Stack v2 domain entries, Shared Family Week events, and Nutrition water state, and rebuild `/life-stack` as the metric-first 3-column `.hq-domain-card-v2` overview grid with live KPIs synced to the Dashboard `Life Stack pulse` card.

## Dependencies

- [032 — Add @tutti/ui v2 primitives, dialogs, and Undo toasts](032-tutti-ui-v2-components-dialogs-and-undo-toasts.md)

## Requirements

- [L2-018](../specs/L2.md#l2-018-life-stack-seven-domain-overview-grid) — Life Stack Seven-Domain Overview Grid
- [L2-019](../specs/L2.md#l2-019-life-stack-domain-detail-view-and-interactive-priorities) — Life Stack Domain Detail View and Interactive Priorities
- [L2-038](../specs/L2.md#l2-038-wcag-22-aa-accessibility-in-light-and-dark-themes) — WCAG 2.2 AA Accessibility in Light and Dark Themes
- [L2-048](../specs/L2.md#l2-048-bespoke-life-stack-domain-workspaces) — Bespoke Life Stack Domain Workspaces

## Design

- [User journeys](../journeys.md)
- [Manage Life Stack domains](../detailed-designs/life-stack/manage-life-stack-domains/README.md)
- [Life Stack mock](../mocks/pages/life-stack/default.html)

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

- Preserves existing `/api/life-areas/{id}/tasks` and `/api/family-members/{id}/tasks` endpoints for backward compatibility.
