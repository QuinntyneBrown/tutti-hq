# 024 — Videos gallery and playback

**Status:** Open · **Type:** Slice · **Journey:** J13 · **Effort:** 1 day · **Depends on:** #005

## Goal

The operator browses 16:9 workspace videos with status and duration badges and starts playback.

## Dependencies

- [005 — Workspace shell: top bar, navigation rail, Recents, toasts and state frame](005-workspace-shell-nav-recents-and-toasts.md)
- Parent epic: [020 — Agents directory, documents, videos and settings](020-epic-agents-media-and-settings.md)

## Requirements

- [L2-028](../specs/L2.md#l2-028-videos-gallery-listing-and-playback-initiation) — Videos Gallery Listing and Playback Initiation
- [L2-037](../specs/L2.md#l2-037-state-persistence-and-loading-empty-and-error-states) — State Persistence and Loading, Empty, and Error States

## Design

- [Magic Patterns file](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8) · [Design index](../designs.md) · [User journeys](../journeys.md)
- [Browse videos gallery design](../detailed-designs/workspace-media/browse-videos-gallery/README.md)
- [Videos mock](../mocks/pages/videos/default.html)
- [Badge](../design-system/components/badge.html)
- [AGENTS.md UI restraint](../../AGENTS.md)

## Acceptance tests (ATDD)

Write these first as failing tests tagged `// Traces to: L2-XXX` (xUnit for the API, Vitest for `@tutti/ui`, Playwright for end-to-end).

- [ ] Given 4 seeded videos, then each card shows 16:9 frame, duration, status, title, summary, domain and date (L2-028 AC1).
- [ ] Given play on the Agent Queue Cutover Walkthrough, then toast `Playing "Tutti HQ — Agent Queue Cutover Walkthrough" (04:18)` shows (L2-028 AC2).
- [ ] Given zero videos, then an empty state renders (L2-028 AC3).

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
