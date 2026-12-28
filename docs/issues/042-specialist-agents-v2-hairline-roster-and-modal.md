# 042 — Specialist agents v2 hairline roster, modal, and custom delete

**Status:** Completed · **Type:** Slice · **Journey:** J10 · **Effort:** 1.5 days · **Depends on:** #032

**Epic:** [031 — Complete Magic Patterns v2 Application Parity](031-epic-magic-patterns-v2-parity.md)

## Goal

Rebuild `/agents` as a 5-row paginated hairline roster (`1–5 of 8`) with status dots, click-to-expand bios and capability pills, `Chat` launch button, domain filter pills with no-results reset, focus-trapped `NewAgentDialog` modal, and `DELETE /api/agents/{id}` with `ConfirmDeleteDialog` for custom specialists.

## Dependencies

- [032 — Add @tutti/ui v2 primitives, dialogs, and Undo toasts](032-tutti-ui-v2-components-dialogs-and-undo-toasts.md)

## Requirements

- [L2-025](../specs/L2.md#l2-025-specialist-agents-directory-and-domain-filtering) — Specialist Agents Directory and Domain Filtering
- [L2-026](../specs/L2.md#l2-026-creating-custom-specialist-agents) — Creating Custom Specialist Agents
- [L2-049](../specs/L2.md#l2-049-system-ui-dialogs-page-states-and-undo-toasts) — System UI Dialogs, Page States, and Undo Toasts

## Design

- [User journeys](../journeys.md)
- [Manage specialist agents](../detailed-designs/agents/manage-specialist-agents/README.md)
- [Agents mock](../mocks/pages/agents/default.html)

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

- Seeded specialists cannot be deleted (`409 Conflict`).
