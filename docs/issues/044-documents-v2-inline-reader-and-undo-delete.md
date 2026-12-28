# 044 — Documents v2 inline reader and Undo delete

**Status:** Completed · **Type:** Slice · **Journey:** J12 · **Effort:** 1.5 days · **Depends on:** #032

**Epic:** [031 — Complete Magic Patterns v2 Application Parity](031-epic-magic-patterns-v2-parity.md)

## Goal

Upgrade `Documents` with 7 canonical seeded documents (including `summary`, `keyFacts`, `filePath`), domain filter tabs (`All`, `Consulting`, `Photography`, `Family`, `Finance`), 5-row pagination (`1–5 of 7`), expandable inline reader (`Copy`, `Discuss`, `Delete`), and soft-delete/restore endpoints powering `ConfirmDeleteDialog` + `Undo` toast.

## Dependencies

- [032 — Add @tutti/ui v2 primitives, dialogs, and Undo toasts](032-tutti-ui-v2-components-dialogs-and-undo-toasts.md)

## Requirements

- [L2-007](../specs/L2.md#l2-007-calm-workspace-toast-notifications) — Calm Workspace Toast Notifications
- [L2-027](../specs/L2.md#l2-027-documents-library-listing-live-search-and-opening) — Documents Library Listing, Live Search, and Opening
- [L2-036](../specs/L2.md#l2-036-filtering-search-and-workspace-data-scalability) — Filtering, Search, and Workspace Data Scalability
- [L2-049](../specs/L2.md#l2-049-system-ui-dialogs-page-states-and-undo-toasts) — System UI Dialogs, Page States, and Undo Toasts

## Design

- [User journeys](../journeys.md)
- [Browse documents library](../detailed-designs/workspace-media/browse-documents-library/README.md)
- [Documents mock](../mocks/pages/documents/default.html) · [Expanded mock](../mocks/pages/documents/expanded.html)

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

- Preserves `"cabin"` search matching and `<= 150ms` p95 latency at 1,000 documents.
