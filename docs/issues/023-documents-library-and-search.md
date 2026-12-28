# 023 — Documents library with live search

**Status:** Open · **Type:** Slice · **Journey:** J12 · **Effort:** 1 day · **Depends on:** #005

## Goal

The operator filters workspace documents live by title or domain and opens them.

## Dependencies

- [005 — Workspace shell: top bar, navigation rail, Recents, toasts and state frame](005-workspace-shell-nav-recents-and-toasts.md)
- Parent epic: [020 — Agents directory, documents, videos and settings](020-epic-agents-media-and-settings.md)

## Requirements

- [L2-027](../specs/L2.md#l2-027-documents-library-listing-live-search-and-opening) — Documents Library Listing, Live Search, and Opening
- [L2-036](../specs/L2.md#l2-036-filtering-search-and-workspace-data-scalability) — Filtering, Search, and Workspace Data Scalability
- [L2-037](../specs/L2.md#l2-037-state-persistence-and-loading-empty-and-error-states) — State Persistence and Loading, Empty, and Error States

## Design

- [Magic Patterns file](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8) · [Design index](../designs.md) · [User journeys](../journeys.md)
- [Browse documents library design](../detailed-designs/workspace-media/browse-documents-library/README.md)
- [Documents mock](../mocks/pages/documents/default.html)
- [List](../design-system/components/list.html)
- [AGENTS.md UI restraint](../../AGENTS.md)

## Acceptance tests (ATDD)

Write these first as failing tests tagged `// Traces to: L2-XXX` (xUnit for the API, Vitest for `@tutti/ui`, Playwright for end-to-end).

- [ ] Given `cabin`, then only `March Break Family Cabin Shortlist` shows (L2-027 AC1).
- [ ] Given zero matches, then a no-results state with clear-search renders (L2-027 AC2).
- [ ] Given a row activation, then toast `Opened "<title>"` shows and the query stays (L2-027 AC3).
- [ ] Given 1,000 documents, then filtering responds within 150ms and lists >50 items paginate (L2-036 AC1).

## Definition of done

Mark steps that do not apply as `N/A — <reason>`.

- [ ] 1. L1/L2 requirements added or updated
- [ ] 2. `docs/journeys.md` updated at start (target journey and current estimate)
- [ ] 3. Magic Patterns design confirmed (UI)
- [ ] 4. HTML mocks match the design (UI)
- [ ] 5. Shared Angular components library updated (UI, single source of truth)
- [ ] 6. Detailed design or notes updated
- [ ] 7. Automated tests written and passing
- [ ] 8. `docs/journeys.md` updated on completion (verified `Completion %` and updated `Estimate (days)`), requirement and issue statuses updated, pushed to `main`

## Notes

- **Architecture (non-negotiable):** .NET 10 ASP.NET Core Web API backend (`backend/`, SQLite via EF Core) + Angular multi-project workspace (`frontend/`) with the dedicated shared components library `projects/tutti-ui` (`@tutti/ui`) and the app `projects/tutti-hq-app`.
- **Single source of truth:** every design system primitive from `docs/design-system/` is implemented once in `@tutti/ui` and imported everywhere; never duplicate components, brand SVGs or tokens in feature views.
- **Scope:** only what is in Magic Patterns (`o23nt8cjBzPcRRCSzVuSa8`); no sign-in/login/auth; agent interactions are deterministic simulations from the .NET `SimulatedAgentEngine` (no LLM/provider keys).
- **UI restraint:** follow [AGENTS.md](../../AGENTS.md) — no meta labels, no filler copy, drag handles instead of steppers, quiet `...` menus.
- **Living journeys:** update [journeys.md](../journeys.md) `Completion %` and `Estimate (days)` on every change.
