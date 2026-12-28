# 030 — Align requirements specs and detailed software design documents

**Status:** Completed · **Type:** Slice · **Journey:** J01 · **Effort:** 1 day · **Depends on:** #029

## Goal

Bring `docs/specs/L1.md`, `docs/specs/L2.md`, `docs/detailed-designs/` (index, API contract, 8 drifted vertical feature READMEs, and 61 rendered PlantUML `.puml`/`.png` diagrams including new `sequence-vanessa-dueq-oggio.puml`) into full alignment with the canonical 18-screen Magic Patterns file (`o23nt8cjBzPcRRCSzVuSa8`), the rebuilt 23-screen / 102-file HTML mock suite (`docs/mocks/`, `#028`), the re-extracted 65-page / 44-component / 315-token design system (`docs/design-system/`, `#029`), and the implemented `.NET` / Angular codebase (`#026`–`#027`).

## Dependencies

- [029 — Extract design system for rebuilt HTML mocks](029-extract-design-system-for-rebuilt-html-mocks.md)

## Requirements

- [L2-047](../specs/L2.md#l2-047-extracted-design-system-and-token-parity) — Extracted Design System and Token Parity
- [L2-048](../specs/L2.md#l2-048-bespoke-life-stack-domain-workspaces) — Bespoke Life Stack Domain Workspaces
- [L2-049](../specs/L2.md#l2-049-system-ui-dialogs-page-states-and-undo-toasts) — System UI Dialogs, Page States, and Undo Toasts
- [L2-044](../specs/L2.md#l2-044-vanessa-brown-due-to-q-running-balance-ledger-and-recurring-auto-debits) — Vanessa Brown Due to Q Running-Balance Ledger and Recurring Auto-Debits
- [L2-045](../specs/L2.md#l2-045-vanessa-brown-family-outings-oggio-picks-forecast-and-search) — Vanessa Brown Family Outings (Oggio) Picks, Forecast, and Search
- [L2-046](../specs/L2.md#l2-046-static-html-mock-suite-parity-with-canonical-magic-patterns-screens) — Static HTML Mock Suite Parity with Canonical Magic Patterns Screens

## Design

- **Requirements:** [L1.md](../specs/L1.md) · [L2.md](../specs/L2.md)
- **Detailed design index & contract:** [docs/detailed-designs/README.md](../detailed-designs/README.md) · [api-contract.md](../detailed-designs/api-contract.md)
- **Updated vertical slices (8):** [render-workspace-shell](../detailed-designs/workspace-shell/render-workspace-shell/README.md) · [manage-life-stack-domains](../detailed-designs/life-stack/manage-life-stack-domains/README.md) · [manage-family-member-workspaces](../detailed-designs/life-stack/manage-family-member-workspaces/README.md) · [conduct-simulated-agent-chat](../detailed-designs/agent-chat/conduct-simulated-agent-chat/README.md) · [manage-specialist-agents](../detailed-designs/agents/manage-specialist-agents/README.md) · [browse-documents-library](../detailed-designs/workspace-media/browse-documents-library/README.md) · [browse-videos-gallery](../detailed-designs/workspace-media/browse-videos-gallery/README.md) · [configure-workspace-settings](../detailed-designs/settings/configure-workspace-settings/README.md)
- **Design system & mocks:** [docs/design-system/index.html](../design-system/index.html) · [docs/mocks/index.html](../mocks/index.html)

## Acceptance tests (ATDD)

- [x] Given `docs/specs/L1.md` and `docs/specs/L2.md` are audited, then every active `L2-001`–`L2-030` and `L2-032`–`L2-049` traces to exactly one valid `L1-NNN`, every `L1-NNN` has at least one L2, all existing heading anchors remain intact, and `docs/specs/L2.md` contains zero ambiguous obligation words (`should`, `may`, `might`).
- [x] Given `python3 .agents/skills/writing-software-design-documents/scripts/render_puml.py docs/detailed-designs` runs, then all `61` `.puml` diagrams render cleanly to sibling `.png` images with `0` failures (`L2-044`, `L2-045`, `L2-048`).
- [x] Given `docs/detailed-designs/` is audited for traceability, house voice, and C4 macro purity, then every active L2 appears in `docs/detailed-designs/README.md` and a feature `README.md`, every image link resolves, every C4 `.puml` uses `<C4/...>` macros only, and zero stale `Ask Clara` / `Ask <Agent>` references or `we`/`you`/`must` prose violations appear.
- [x] Given `npm test`, `check_mocks.py docs/mocks`, and `check_design_system.py docs/design-system` run, then all checks pass with `0` errors and `0` warnings (`L2-046`, `L2-047`, `L2-049`).

## Definition of done

Mark steps that do not apply as `N/A — <reason>`.

- [x] 1. L1/L2 requirements added or updated (`L1-006`, `L1-007`, `L1-017`; `L2-001`–`L2-046` aligned in place; `L2-047`–`L2-049` added)
- [x] 2. `docs/journeys.md` updated at start (target journey and current estimate)
- [x] 3. Magic Patterns design confirmed (canonical 18-screen `o23nt8cjBzPcRRCSzVuSa8`)
- [x] 4. HTML mocks match the design (`docs/mocks/`, 23 screens / 102 files verified with `check_mocks.py`)
- [x] 5. Shared Angular components library updated (`N/A — documentation alignment slice; @tutti/ui already synced in #029`)
- [x] 6. Detailed design or notes updated (`docs/detailed-designs/README.md`, `api-contract.md`, 8 drifted slices, 61 rendered diagrams)
- [x] 7. Automated tests written and passing (`render_puml.py`, traceability/house-voice audit, `npm test`, `check_mocks.py`, `check_design_system.py`)
- [x] 8. `docs/journeys.md` updated on completion (verified `Completion %` and updated `Estimate (days)`), requirement and issue statuses updated, pushed to `main`

## Notes

- **User request:** `/plan update specs with /engineering-requirements skill and then update detailed software documents using the installed skill. Ensure they align`
- **API honesty:** `api-contract.md` documents all implemented `VanessaEndpoints` routes verbatim and tags mock-only v2 endpoints (`POST /api/life-areas/{id}/entries`, `DELETE /api/agents/{id}`, `DELETE /api/documents/{id}`, chapter seek telemetry) as **Planned v2** with `<TO SUPPLY>` where payloads are undecided.
