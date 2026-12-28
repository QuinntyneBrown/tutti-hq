# 022 — Settings: appearance and trusted filesystem folders

**Status:** Completed · **Type:** Slice · **Journey:** J11 · **Effort:** 1.5 days · **Depends on:** #019

**Epic:** [020 — Agents directory, documents, videos and settings](020-epic-agents-media-and-settings.md)

## Goal

The operator switches Paper Light / Night Dark appearance in sync with the top bar and adds or removes authorized folders in `Trusted filesystem folders` with full `.NET` validation, audit logging, and immediate synchronization with the `Chat` folder picker.

## Dependencies

- [019 — Chat working folder picker and trusted folder guard](019-chat-working-folder-and-trusted-folder-guard.md)

## Requirements

- [L2-029](../specs/L2.md#l2-029-settings-appearance-and-trusted-filesystem-folders-management) — Settings Appearance and Trusted Filesystem Folders Management
- [L2-002](../specs/L2.md#l2-002-light-and-dark-workspace-theme-tokens-and-typography) — Light and Dark Workspace Theme Tokens and Typography
- [L2-033](../specs/L2.md#l2-033-local-filesystem-allowlist-and-path-traversal-prevention) — Local Filesystem Allowlist and Path Traversal Prevention
- [L2-034](../specs/L2.md#l2-034-data-protection-transport-security-and-safe-error-handling) — Data Protection, Transport Security, and Safe Error Handling
- [L2-039](../specs/L2.md#l2-039-operational-observability-and-audit-logging) — Operational Observability and Audit Logging

## Design

- **Magic Patterns:** [Tutti HQ Dashboard](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=mnzP8htErNoFPXX9Kikn6J) · [Design index](../designs.md) · [User journeys](../journeys.md)
- **Detailed design:** [Configure workspace settings](../detailed-designs/settings/configure-workspace-settings/README.md)
- **HTML mocks:** [Settings default](../mocks/pages/settings/default.html) · [Settings loading](../mocks/pages/settings/loading.html) · [Settings error](../mocks/pages/settings/error.html) · [Settings invalid](../mocks/pages/settings/invalid.html) · [Settings submitting](../mocks/pages/settings/submitting.html) · [Settings success](../mocks/pages/settings/success.html)
- **Design system tokens:** [tokens.css](../design-system/tokens/tokens.css) · [tokens.json](../design-system/tokens/tokens.json) (`--font-family-mono`, `--color-bg-surface`, `--color-border-default`, `--color-danger-fg`, `--color-success-fg`)
- **Library components imported from `@tutti/ui`:** [Card](../design-system/components/card.html) · [Switch](../design-system/components/switch.html) · [Radio group](../design-system/components/radio-group.html) · [Text field](../design-system/components/text-field.html) · [Form field](../design-system/components/form-field.html) · [Form layout](../design-system/components/form-layout.html) · [List](../design-system/components/list.html) · [Button](../design-system/components/button.html) · [Inline message](../design-system/components/inline-message.html) · [Alert](../design-system/components/alert.html) · [Toast](../design-system/components/toast.html)
- **Patterns & foundations:** [Forms](../design-system/patterns/forms.html) · [Feedback and loading](../design-system/patterns/feedback-and-loading.html) · [Theming](../design-system/foundations/theming.html)
- **UI restraint:** [AGENTS.md](../../AGENTS.md) — `max-w-3xl` column containing strictly the two Magic Patterns Settings sections (`Appearance` and `Trusted filesystem folders`) with zero extra account/auth/billing tabs.

## Acceptance tests (ATDD)

Write these first as failing tests tagged `// Traces to: L2-XXX` (xUnit for the API, Vitest for `@tutti/ui`, Playwright for end-to-end).

- [x] Given `C:\projects\client-app` is submitted in `Trusted filesystem folders`, then it appends in monospace, persists via `.NET` API, appears in the `Chat` `Add folder` popover, writes an audit record, and displays toast `"Added trusted folder: C:\projects\client-app"` (`L2-029` AC1, `L2-039` AC1).
- [x] Given an empty, relative, traversal (`..`), OS system directory (`C:\Windows`), or duplicate path, then submission is rejected with an inline validation error and HTTP `400`/`403` and the list remains unchanged (`L2-029` AC2, `L2-033`).
- [x] Given `Remove` is clicked on a trusted folder, then it is removed via `.NET` API, writes an audit record, shows toast `"Removed <folder>"`, leaves the `Chat` folder picker, and subsequent sends referencing it return HTTP `403` (`L2-029` AC3, `L2-033` AC3).
- [x] Given the Appearance control switches between Paper Light and Night Dark, then the theme updates immediately in sync with the top bar and persists across reload (`L2-002` AC1, AC2).
- [x] Given browser storage and production bundles are inspected, then zero secrets or paths outside configured trusted folders appear (`L2-034` AC2).

## Definition of done

Mark steps that do not apply as `N/A — <reason>`.

- [x] 1. L1/L2 requirements added or updated
- [x] 2. `docs/journeys.md` updated at start (target journey `J11` and current estimate)
- [x] 3. Magic Patterns design confirmed (UI)
- [x] 4. HTML mocks match the design (UI)
- [x] 5. Shared Angular components library (`@tutti/ui`) consumed exclusively (zero duplicated primitives in `tutti-hq-app`)
- [x] 6. Detailed design or notes updated
- [x] 7. Automated tests written and passing
- [x] 8. `docs/journeys.md` updated on completion (verified `Completion %` and updated `Estimate (days)`), requirement and issue statuses updated, pushed to `main`

## Notes

- **Architecture (non-negotiable):** `.NET` ASP.NET Core Web API (`backend/`) + Angular multi-project workspace (`frontend/`: `@tutti/ui` library + `tutti-hq-app`).
- **Scope:** Strictly Magic Patterns (`o23nt8cjBzPcRRCSzVuSa8`); zero sign-in/login/auth or profile password screens; deterministic simulated agents only.
- **Living journeys:** Update [journeys.md](../journeys.md) `Completion %` and `Estimate (days)` on every change.
