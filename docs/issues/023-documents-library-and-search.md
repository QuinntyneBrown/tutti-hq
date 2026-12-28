# 023 — Documents library with live search

**Status:** Completed · **Type:** Slice · **Journey:** J12 · **Effort:** 1 day · **Depends on:** #005

**Epic:** [020 — Agents directory, documents, videos and settings](020-epic-agents-media-and-settings.md)

## Goal

The operator browses the bordered workspace documents list, filters documents live case-insensitively across title and domain (scaling smoothly to 1,000+ documents with pagination), and opens documents via click or keyboard while preserving the active search query.

## Dependencies

- [005 — Workspace shell: top bar, navigation rail, Recents, toasts and state frame](005-workspace-shell-nav-recents-and-toasts.md)

## Requirements

- [L2-027](../specs/L2.md#l2-027-documents-library-listing-live-search-and-opening) — Documents Library Listing, Live Search, and Opening
- [L2-036](../specs/L2.md#l2-036-filtering-search-and-workspace-data-scalability) — Filtering, Search, and Workspace Data Scalability
- [L2-037](../specs/L2.md#l2-037-state-persistence-and-loading-empty-and-error-states) — State Persistence and Loading, Empty, and Error States

## Design

- **Magic Patterns:** [Tutti HQ Dashboard](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=mnzP8htErNoFPXX9Kikn6J) · [Design index](../designs.md) · [User journeys](../journeys.md)
- **Detailed design:** [Browse documents library](../detailed-designs/workspace-media/browse-documents-library/README.md)
- **HTML mocks:** [Documents default](../mocks/pages/documents/default.html) · [Documents loading](../mocks/pages/documents/loading.html) · [Documents empty](../mocks/pages/documents/empty.html) · [Documents error](../mocks/pages/documents/error.html) · [Documents no-results](../mocks/pages/documents/no-results.html)
- **Design system tokens:** [tokens.css](../design-system/tokens/tokens.css) · [tokens.json](../design-system/tokens/tokens.json) (`--font-family-mono`, `--color-bg-surface`, `--color-border-default`, `--color-fg-muted`)
- **Library components imported from `@tutti/ui`:** [List](../design-system/components/list.html) · [Table](../design-system/components/table.html) · [Pagination](../design-system/components/pagination.html) · [Text field](../design-system/components/text-field.html) · [Badge](../design-system/components/badge.html) · [Divider](../design-system/components/divider.html) · [Empty state](../design-system/components/empty-state.html) · [Toast](../design-system/components/toast.html)
- **Patterns & foundations:** [Data tables and lists](../design-system/patterns/data-tables-and-lists.html) · [Empty and error states](../design-system/patterns/empty-and-error-states.html) · [Typography](../design-system/foundations/typography.html)
- **UI restraint:** [AGENTS.md](../../AGENTS.md) — clean single-input live filter (`placeholder="Filter documents…"`), scannable bordered rows with type badge and monospace updated timestamp, zero extra filter toolbars or column banners.

## Acceptance tests (ATDD)

Write these first as failing tests tagged `// Traces to: L2-XXX` (xUnit for the API, Vitest for `@tutti/ui`, Playwright for end-to-end).

- [x] Given the 5 seeded workspace documents, when `"cabin"` is typed into `Filter documents…`, then only `"March Break Family Cabin Shortlist"` (domain `Wife and Kids`, drafted with `Clara`) displays (`L2-027` AC1).
- [x] Given a search query matching zero documents, then a no-results empty state renders with a one-click clear-search button (`L2-027` AC2).
- [x] Given a document row is clicked or activated via `Enter`/`Space`, then toast `"Opened \"<title>\""` displays while preserving the active search query (`L2-027` AC3).
- [x] Given 1,000 seeded documents, when filtering runs, then results render within `<= 150ms` (p95) without blocking input and lists `> 50` items paginate via `@tutti/ui` `Pagination` (`L2-036` AC1).

## Definition of done

Mark steps that do not apply as `N/A — <reason>`.

- [x] 1. L1/L2 requirements added or updated
- [x] 2. `docs/journeys.md` updated at start (target journey `J12` and current estimate)
- [x] 3. Magic Patterns design confirmed (UI)
- [x] 4. HTML mocks match the design (UI)
- [x] 5. Shared Angular components library (`@tutti/ui`) consumed exclusively (zero duplicated primitives in `tutti-hq-app`)
- [x] 6. Detailed design or notes updated
- [x] 7. Automated tests written and passing
- [x] 8. `docs/journeys.md` updated on completion (verified `Completion %` and updated `Estimate (days)`), requirement and issue statuses updated, pushed to `main`

## Notes

- **Architecture (non-negotiable):** `.NET` ASP.NET Core Web API (`backend/`) + Angular multi-project workspace (`frontend/`: `@tutti/ui` library + `tutti-hq-app`).
- **Scope:** Strictly Magic Patterns (`o23nt8cjBzPcRRCSzVuSa8`); zero sign-in/login/auth; deterministic simulated agents only.
- **Living journeys:** Update [journeys.md](../journeys.md) `Completion %` and `Estimate (days)` on every change.
