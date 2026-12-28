# 039 — Shopping bespoke checklist workspace with Clear bought Undo

**Status:** Completed · **Type:** Slice · **Journey:** J19 · **Effort:** 1.5 days · **Depends on:** #033

**Epic:** [031 — Complete Magic Patterns v2 Application Parity](031-epic-magic-patterns-v2-parity.md)

## Goal

Build the bespoke `/life-stack/shopping` workspace with `StatHero` open count and store breakdown (`7 items`, `$246.00 est.`), checkable `.hq-shop-row` items, `+ Add item` form, `Need`/`Bought`/`Costco`/`Market`/`B&H Photo` filters, `Clear bought (N)` bulk action with `Undo` toast restore, `no-results` state, and live KPI sync.

## Dependencies

- [033 — Metric-first Life Stack overview, live KPIs, and domain entries API](033-life-stack-metric-overview-and-entries-api.md)

## Requirements

- [L2-007](../specs/L2.md#l2-007-calm-workspace-toast-notifications) — Calm Workspace Toast Notifications
- [L2-019](../specs/L2.md#l2-019-life-stack-domain-detail-view-and-interactive-priorities) — Life Stack Domain Detail View and Interactive Priorities
- [L2-032](../specs/L2.md#l2-032-input-validation-output-encoding-and-file-upload-hardening) — Input Validation, Output Encoding, and File Upload Hardening
- [L2-048](../specs/L2.md#l2-048-bespoke-life-stack-domain-workspaces) — Bespoke Life Stack Domain Workspaces
- [L2-049](../specs/L2.md#l2-049-system-ui-dialogs-page-states-and-undo-toasts) — System UI Dialogs, Page States, and Undo Toasts

## Design

- [User journeys](../journeys.md)
- [Manage Life Stack domains](../detailed-designs/life-stack/manage-life-stack-domains/README.md)
- [Shopping mock](../mocks/pages/shopping/default.html)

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

- Zero nested interactive controls in `.hq-shop-row`. Zero dedicated agent or chat UI.
