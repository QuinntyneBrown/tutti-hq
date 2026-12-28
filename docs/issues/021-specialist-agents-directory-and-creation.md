# 021 — Specialist agents directory, filters and custom agent creation

**Status:** Completed · **Type:** Slice · **Journey:** J10 · **Effort:** 2 days · **Depends on:** #007

**Epic:** [020 — Agents directory, documents, videos and settings](020-epic-agents-media-and-settings.md)

## Goal

The operator browses the 8 seeded specialist agents, filters them live by domain pill, launches direct `Chat` sessions, and creates custom specialist agents that persist via the `.NET` API and immediately appear in both the `Agents` directory and the `Chat` agent selector with deterministic simulated replies.

## Dependencies

- [007 — Simulated agent chat with Recents sync](007-simulated-agent-chat-and-recents.md)

## Requirements

- [L2-025](../specs/L2.md#l2-025-specialist-agents-directory-and-domain-filtering) — Specialist Agents Directory and Domain Filtering
- [L2-026](../specs/L2.md#l2-026-creating-custom-specialist-agents) — Creating Custom Specialist Agents
- [L2-032](../specs/L2.md#l2-032-input-validation-output-encoding-and-file-upload-hardening) — Input Validation, Output Encoding, and File Upload Hardening
- [L2-036](../specs/L2.md#l2-036-filtering-search-and-workspace-data-scalability) — Filtering, Search, and Workspace Data Scalability
- [L2-040](../specs/L2.md#l2-040-deterministic-simulated-specialist-agent-responses-via-net-backend) — Deterministic Simulated Specialist Agent Responses via .NET Backend

## Design

- **Magic Patterns:** [Tutti HQ Dashboard](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=mnzP8htErNoFPXX9Kikn6J) · [Design index](../designs.md) · [User journeys](../journeys.md)
- **Detailed design:** [Manage specialist agents](../detailed-designs/agents/manage-specialist-agents/README.md)
- **HTML mocks:** [Agents default](../mocks/pages/agents/default.html) · [Agents loading](../mocks/pages/agents/loading.html) · [Agents empty](../mocks/pages/agents/empty.html) · [Agents error](../mocks/pages/agents/error.html) · [Agents no-results](../mocks/pages/agents/no-results.html) · [New agent default](../mocks/dialogs/new-agent/default.html) · [New agent busy](../mocks/dialogs/new-agent/busy.html) · [New agent invalid](../mocks/dialogs/new-agent/invalid.html)
- **Design system tokens:** [tokens.css](../design-system/tokens/tokens.css) · [tokens.json](../design-system/tokens/tokens.json) (`--color-agent-*`, `--color-success-fg`, `--color-accent`, `--layout-breakpoint-sm`, `--layout-breakpoint-xl`)
- **Library components imported from `@tutti/ui`:** [Card](../design-system/components/card.html) · [Brand mark](../design-system/components/brand-mark.html) · [Avatar](../design-system/components/avatar.html) · [Badge](../design-system/components/badge.html) · [Chip](../design-system/components/chip.html) · [Button](../design-system/components/button.html) · [Text field](../design-system/components/text-field.html) · [Select](../design-system/components/select.html) · [Form field](../design-system/components/form-field.html) · [Form layout](../design-system/components/form-layout.html) · [Inline message](../design-system/components/inline-message.html) · [Empty state](../design-system/components/empty-state.html) · [Toast](../design-system/components/toast.html)
- **Patterns & foundations:** [Data tables and lists](../design-system/patterns/data-tables-and-lists.html) · [Forms](../design-system/patterns/forms.html) · [Empty and error states](../design-system/patterns/empty-and-error-states.html) · [Color](../design-system/foundations/color.html)
- **UI restraint:** [AGENTS.md](../../AGENTS.md) — exact seeded initials (`LM`, `NR`, `PN`, `VR`, `ML`) and 4 capability tags per specialist, live domain filter pills without redundant count badges, inline `New specialist agent` form with crisp validation.

## Acceptance tests (ATDD)

Write these first as failing tests tagged `// Traces to: L2-XXX` (xUnit for the API, Vitest for `@tutti/ui`, Playwright for end-to-end).

- [x] Given `"All"` is selected on `Agents`, then all 8 seeded specialists (`Tutti Bot`, `Atlas`, `Luma`, `Clara`, `Nora`, `Penn`, `Vera`, `Milo`) render with tinted avatar/mark, specialty, status badge (`Active`, `In meeting`, `Ready`), bio, capabilities, domain, and `Chat` button (`L2-025` AC1).
- [x] Given the `"Photography"` pill is selected, then only Photography agents (`Luma` + custom Photography agents) display with the active pill highlighted in Signal (`L2-025` AC2).
- [x] Given a filter matches zero agents, then a no-results empty state displays with a one-click reset to `"All"` (`L2-025` AC3).
- [x] Given `Chat` is clicked on `Clara`, then navigation opens `Chat` with `Clara` selected for a new conversation (`L2-025` AC4).
- [x] Given `"Theo"` / `"Client Proposals"` / `"Software Consulting"` is submitted in `New specialist agent`, then `"Theo"` (initials `"TH"`, status `"Ready"`) persists via `.NET` API, appears in `Agents` and `Chat` selector, shows toast `"Added agent Theo (Client Proposals)"`, and produces deterministic simulated replies naming `"Theo"` and `"Client Proposals"` (`L2-026` AC1, `L2-040` AC3).
- [x] Given blank or over-limit `name` (`> 40` chars) or `specialty` (`> 60` chars), then inline validation errors identify each invalid field and `.NET` returns HTTP `400` (`L2-026` AC2, `L2-032` AC3).
- [x] Given 100 agents exist, when domain filtering runs, then results render within `<= 150ms` (p95) (`L2-036`).

## Definition of done

Mark steps that do not apply as `N/A — <reason>`.

- [x] 1. L1/L2 requirements added or updated
- [x] 2. `docs/journeys.md` updated at start (target journey `J10` and current estimate)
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
