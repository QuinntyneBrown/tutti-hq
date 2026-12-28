# 025 — Responsive, accessibility and performance acceptance audit

**Status:** Open · **Type:** Slice · **Journey:** n/a · **Effort:** 1.5 days · **Depends on:** #011, #012, #013, #014, #017, #019, #021, #022, #023, #024

## Goal

Every view passes the XS/MD/XL overflow checks, WCAG 2.2 AA keyboard and nesting audits and the performance budgets end-to-end.

## Dependencies

- [011 — Direct drag-to-reorder and drag-to-resize cards](011-dashboard-drag-reorder-and-resize.md)
- [012 — Ask Tutti Bot, Meetings and Approvals cards](012-ask-tutti-bot-meetings-and-approvals-cards.md)
- [013 — Scheduled work card: run, pause and resume](013-scheduled-work-card.md)
- [014 — Life Stack pulse, Agents, Telemetry and Note cards](014-pulse-agents-telemetry-and-note-cards.md)
- [017 — Wife and Kids nested family member workspaces](017-wife-and-kids-family-member-workspaces.md)
- [019 — Chat working folder picker and trusted folder guard](019-chat-working-folder-and-trusted-folder-guard.md)
- [021 — Specialist agents directory, filters and custom agent creation](021-specialist-agents-directory-and-creation.md)
- [022 — Settings: appearance and trusted filesystem folders](022-workspace-settings-appearance-and-trusted-folders.md)
- [023 — Documents library with live search](023-documents-library-and-search.md)
- [024 — Videos gallery and playback](024-videos-gallery-and-playback.md)

## Requirements

- [L2-030](../specs/L2.md#l2-030-viewport-adaptation-across-xs-sm-md-lg-and-xl-breakpoints) — Viewport Adaptation Across XS, SM, MD, LG, and XL Breakpoints
- [L2-035](../specs/L2.md#l2-035-page-load-interaction-latency-and-frame-rate-budgets) — Page Load, Interaction Latency, and Frame-Rate Budgets
- [L2-036](../specs/L2.md#l2-036-filtering-search-and-workspace-data-scalability) — Filtering, Search, and Workspace Data Scalability
- [L2-038](../specs/L2.md#l2-038-wcag-22-aa-accessibility-in-light-and-dark-themes) — WCAG 2.2 AA Accessibility in Light and Dark Themes
- [L2-032](../specs/L2.md#l2-032-input-validation-output-encoding-and-file-upload-hardening) — Input Validation, Output Encoding, and File Upload Hardening

## Design

- [Magic Patterns file](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8) · [Design index](../designs.md) · [User journeys](../journeys.md)
- [Accessibility foundation](../design-system/foundations/accessibility.html)
- [Responsive foundation](../design-system/foundations/responsive.html)
- [AGENTS.md UI restraint](../../AGENTS.md)

## Acceptance tests (ATDD)

Write these first as failing tests tagged `// Traces to: L2-XXX` (xUnit for the API, Vitest for `@tutti/ui`, Playwright for end-to-end).

- [ ] Given 390/768/1280px, then every view has `scrollWidth <= innerWidth` and correct column counts (L2-030 AC1–AC3).
- [ ] Given keyboard-only traversal, then every control is reachable with visible focus and no traps (L2-038 AC2).
- [ ] Given an automated DOM audit, then zero nested interactive controls and zero missing names (L2-038 AC3).
- [ ] Given XSS payloads in names, notes, tasks and messages, then they render as inert text (L2-032 AC1).
- [ ] Given 20 view transitions, then p95 render <= 100ms (L2-035 AC2).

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
