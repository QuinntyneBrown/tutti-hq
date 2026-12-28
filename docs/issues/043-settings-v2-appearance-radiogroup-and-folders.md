# 043 — Settings v2 Appearance radiogroup and four trusted folders

**Status:** Completed · **Type:** Slice · **Journey:** J11 · **Effort:** 0.5 days · **Depends on:** #032

**Epic:** [031 — Complete Magic Patterns v2 Application Parity](031-epic-magic-patterns-v2-parity.md)

## Goal

Update `/settings` to the single-row `Appearance` radiogroup (`Paper Light` / `Night Dark`), align the 4 canonical seeded trusted folders (`C:\Users\quinn\Documents\LifeStack` added), show `<N> allowed`, rename actions to `Revoke` and `Allow folder`, and validate new paths in a focus-trapped modal.

## Dependencies

- [032 — Add @tutti/ui v2 primitives, dialogs, and Undo toasts](032-tutti-ui-v2-components-dialogs-and-undo-toasts.md)

## Requirements

- [L2-002](../specs/L2.md#l2-002-light-and-dark-workspace-theme-tokens-and-typography) — Light and Dark Workspace Theme Tokens and Typography
- [L2-029](../specs/L2.md#l2-029-settings-appearance-and-trusted-filesystem-folders-management) — Settings Appearance and Trusted Filesystem Folders Management
- [L2-049](../specs/L2.md#l2-049-system-ui-dialogs-page-states-and-undo-toasts) — System UI Dialogs, Page States, and Undo Toasts

## Design

- [User journeys](../journeys.md)
- [Configure workspace settings](../detailed-designs/settings/configure-workspace-settings/README.md)
- [Settings mock](../mocks/pages/settings/default.html)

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

- Preserves existing `TrustedFolderGuard` allowlist and audit logging.
