# 022 — Settings: appearance and trusted filesystem folders

**Status:** Open · **Type:** Slice · **Journey:** J11 · **Effort:** 1.5 days · **Depends on:** #019

## Goal

The operator switches Paper/Night appearance and manages the trusted folder allowlist that feeds the Chat folder picker.

## Dependencies

- [019 — Chat working folder picker and trusted folder guard](019-chat-working-folder-and-trusted-folder-guard.md)
- Parent epic: [020 — Agents directory, documents, videos and settings](020-epic-agents-media-and-settings.md)

## Requirements

- [L2-029](../specs/L2.md#l2-029-settings-appearance-and-trusted-filesystem-folders-management) — Settings Appearance and Trusted Filesystem Folders Management
- [L2-002](../specs/L2.md#l2-002-light-and-dark-workspace-theme-tokens-and-typography) — Light and Dark Workspace Theme Tokens and Typography
- [L2-033](../specs/L2.md#l2-033-local-filesystem-allowlist-and-path-traversal-prevention) — Local Filesystem Allowlist and Path Traversal Prevention
- [L2-039](../specs/L2.md#l2-039-operational-observability-and-audit-logging) — Operational Observability and Audit Logging

## Design

- [Magic Patterns file](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8) · [Design index](../designs.md) · [User journeys](../journeys.md)
- [Configure workspace settings design](../detailed-designs/settings/configure-workspace-settings/README.md)
- [Settings mock](../mocks/pages/settings/default.html)
- [Switch](../design-system/components/switch.html)
- [Text field](../design-system/components/text-field.html)
- [AGENTS.md UI restraint](../../AGENTS.md)

## Acceptance tests (ATDD)

Write these first as failing tests tagged `// Traces to: L2-XXX` (xUnit for the API, Vitest for `@tutti/ui`, Playwright for end-to-end).

- [ ] Given `C:\projects\client-app`, then it is added, persists, appears in the picker and toast shows (L2-029 AC1).
- [ ] Given empty, relative, `..` or duplicate paths, then an inline error shows and the list is unchanged (L2-029 AC2).
- [ ] Given Remove, then it is removed, toast `Removed <folder>` shows and it leaves the picker (L2-029 AC3).
- [ ] Given the appearance switch, then the theme changes in sync with the top bar and persists (L2-002 AC1).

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
