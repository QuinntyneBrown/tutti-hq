# 021 — Specialist agents directory, filters and custom agent creation

**Status:** Open · **Type:** Slice · **Journey:** J10 · **Effort:** 2 days · **Depends on:** #007

## Goal

The operator filters the eight specialists by domain, starts chats and adds custom agents that join the roster and chat selector.

## Dependencies

- [007 — Simulated agent chat with Recents sync](007-simulated-agent-chat-and-recents.md)
- Parent epic: [020 — Agents directory, documents, videos and settings](020-epic-agents-media-and-settings.md)

## Requirements

- [L2-025](../specs/L2.md#l2-025-specialist-agents-directory-and-domain-filtering) — Specialist Agents Directory and Domain Filtering
- [L2-026](../specs/L2.md#l2-026-creating-custom-specialist-agents) — Creating Custom Specialist Agents
- [L2-040](../specs/L2.md#l2-040-deterministic-simulated-specialist-agent-responses-via-net-backend) — Deterministic Simulated Specialist Agent Responses via .NET Backend
- [L2-032](../specs/L2.md#l2-032-input-validation-output-encoding-and-file-upload-hardening) — Input Validation, Output Encoding, and File Upload Hardening

## Design

- [Magic Patterns file](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8) · [Design index](../designs.md) · [User journeys](../journeys.md)
- [Manage specialist agents design](../detailed-designs/agents/manage-specialist-agents/README.md)
- [Agents mock](../mocks/pages/agents/default.html)
- [New agent mock](../mocks/dialogs/new-agent/default.html)
- [Badge](../design-system/components/badge.html)
- [Chip](../design-system/components/chip.html)
- [AGENTS.md UI restraint](../../AGENTS.md)

## Acceptance tests (ATDD)

Write these first as failing tests tagged `// Traces to: L2-XXX` (xUnit for the API, Vitest for `@tutti/ui`, Playwright for end-to-end).

- [ ] Given All, then 8 agents render with status, bio, capabilities and Chat (L2-025 AC1).
- [ ] Given Photography, then only Luma (plus custom) renders and the pill is active (L2-025 AC2).
- [ ] Given zero matches, then a no-results state with reset renders (L2-025 AC3).
- [ ] Given Chat on Clara, then Chat opens with Clara (L2-025 AC4).
- [ ] Given Theo / Client Proposals / Software Consulting, then TH Ready agent persists, appears in grid and selector, toast shows (L2-026 AC1).
- [ ] Given blank fields, then inline errors show (L2-026 AC2); Theo replies mention his specialty (L2-040 AC3).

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
