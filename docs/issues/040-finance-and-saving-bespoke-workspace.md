# 040 — Finance and Saving bespoke workspace

**Status:** Completed · **Type:** Slice · **Journey:** J20 · **Effort:** 1 day · **Depends on:** #033

**Epic:** [031 — Complete Magic Patterns v2 Application Parity](031-epic-magic-patterns-v2-parity.md)

## Goal

Build the bespoke `/life-stack/finance-and-saving` workspace with `StatHero` Q4 savings rate (`34.2%`, `$14,200.00 saved Q4`, `$4,620.00 tax due Dec 31`, `$318/mo subs`), `+ Record transfer` form, `All`/`Tax reserves`/`Savings`/`Subscriptions` filters, 5-row paginated list (`1–5 of 8`), settle/delete actions, and live KPI sync.

## Dependencies

- [033 — Metric-first Life Stack overview, live KPIs, and domain entries API](033-life-stack-metric-overview-and-entries-api.md)

## Requirements

- [L2-019](../specs/L2.md#l2-019-life-stack-domain-detail-view-and-interactive-priorities) — Life Stack Domain Detail View and Interactive Priorities
- [L2-032](../specs/L2.md#l2-032-input-validation-output-encoding-and-file-upload-hardening) — Input Validation, Output Encoding, and File Upload Hardening
- [L2-048](../specs/L2.md#l2-048-bespoke-life-stack-domain-workspaces) — Bespoke Life Stack Domain Workspaces

## Design

- [User journeys](../journeys.md)
- [Manage Life Stack domains](../detailed-designs/life-stack/manage-life-stack-domains/README.md)
- [Finance and Saving mock](../mocks/pages/finance-and-saving/default.html)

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

- Zero dedicated agent or chat UI.
