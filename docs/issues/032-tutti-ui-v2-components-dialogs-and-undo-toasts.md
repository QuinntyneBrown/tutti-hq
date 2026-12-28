# 032 — Add @tutti/ui v2 primitives, dialogs, and Undo toasts

**Status:** Completed · **Type:** Slice · **Journey:** J14 · **Effort:** 2 days · **Depends on:** #030

**Epic:** [031 — Complete Magic Patterns v2 Application Parity](031-epic-magic-patterns-v2-parity.md)

## Goal

Add the four newly extracted Magic Patterns v2 shared components (`TuttiStatHeroComponent`, `TuttiDisclosureListComponent`, `TuttiVideoCardComponent`, `TuttiChatComposerComponent`), focus-trapped modal dialogs, `no-results` state cards, and `Undo`-capable workspace toasts to `@tutti/ui` (`frontend/projects/tutti-ui/`), and switch `docs/journeys.md` to the table-only 20-journey format.

## Dependencies

- [030 — Align requirements specs and detailed software design documents](030-align-specs-and-detailed-designs.md)

## Requirements

- [L2-007](../specs/L2.md#l2-007-calm-workspace-toast-notifications) — Calm Workspace Toast Notifications
- [L2-047](../specs/L2.md#l2-047-extracted-design-system-and-token-parity) — Extracted Design System and Token Parity
- [L2-049](../specs/L2.md#l2-049-system-ui-dialogs-page-states-and-undo-toasts) — System UI Dialogs, Page States, and Undo Toasts

## Design

- [User journeys](../journeys.md)
- [Design index](../designs.md)
- [Design system](../design-system/index.html)
- [stat-hero](../design-system/components/stat-hero.html) · [disclosure-list](../design-system/components/disclosure-list.html) · [video-card](../design-system/components/video-card.html) · [chat-composer](../design-system/components/chat-composer.html)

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

- Reuses existing BEM classes in `frontend/projects/tutti-ui/styles/components.css`.
