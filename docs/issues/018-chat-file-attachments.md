# 018 — Chat file attachments via picker and drag-and-drop

**Status:** Completed · **Type:** Slice · **Journey:** J06 · **Effort:** 2 days · **Depends on:** #007

**Epic:** [006 — Simulated agent chat, attachments and working folders](006-epic-simulated-agent-chat.md)

## Goal

Implement `TuttiFileUploadComponent` (file picker, full-canvas drag-and-drop overlay, and removable attachment chips) once in `@tutti/ui` and wire multi-file attachments into `Chat` with extension classification (`image`, `code`, `data`, `doc`), formatted sizes, client + `.NET` upload hardening (`25 MB` per file / `100 MB` per message, executable rejection), and simulated agent file acknowledgement.

## Dependencies

- [007 — Simulated agent chat with Recents sync](007-simulated-agent-chat-and-recents.md)

## Requirements

- [L2-023](../specs/L2.md#l2-023-file-attachments-via-picker-and-full-canvas-drag-and-drop) — File Attachments via Picker and Full-Canvas Drag-and-Drop
- [L2-032](../specs/L2.md#l2-032-input-validation-output-encoding-and-file-upload-hardening) — Input Validation, Output Encoding, and File Upload Hardening
- [L2-040](../specs/L2.md#l2-040-deterministic-simulated-specialist-agent-responses-via-net-backend) — Deterministic Simulated Specialist Agent Responses via .NET Backend

## Design

- **Magic Patterns:** [Tutti HQ Dashboard](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=mnzP8htErNoFPXX9Kikn6J) · [Design index](../designs.md) · [User journeys](../journeys.md)
- **Detailed design:** [Attach files and local folder](../detailed-designs/agent-chat/attach-files-and-local-folder/README.md)
- **HTML mocks:** [Chat default](../mocks/pages/chat/default.html) · [Chat drag-drop](../mocks/pages/chat/drag-drop.html)
- **Design system tokens:** [tokens.css](../design-system/tokens/tokens.css) · [tokens.json](../design-system/tokens/tokens.json) (`--color-accent`, `--color-border-strong`, `--target-min`, `--font-family-mono`, `--z-overlay`)
- **Library components built / imported from `@tutti/ui`:** [File upload](../design-system/components/file-upload.html) (built in `@tutti/ui`) · [Chip](../design-system/components/chip.html) · [Button](../design-system/components/button.html) · [Inline message](../design-system/components/inline-message.html) · [Progress bar](../design-system/components/progress-bar.html) · [Toast](../design-system/components/toast.html)
- **Patterns & foundations:** [Forms](../design-system/patterns/forms.html) · [Feedback and loading](../design-system/patterns/feedback-and-loading.html) · [Dialogs and overlays](../design-system/patterns/dialogs-and-overlays.html) · [Iconography](../design-system/foundations/iconography.html)
- **UI restraint:** [AGENTS.md](../../AGENTS.md) — full-canvas drop overlay appears ONLY while dragging files (`"Drop files to attach"`), compact removable chips with `24px` (`--target-min`) dismiss hit targets, zero upload-zone clutter at rest.

## Acceptance tests (ATDD)

Write these first as failing tests tagged `// Traces to: L2-XXX` (xUnit for the API, Vitest for `@tutti/ui`, Playwright for end-to-end).

- [x] Given one or more files are dragged over the `Chat` canvas, when `dragover` fires, then the full-canvas dashed overlay (`"Drop files to attach"`) becomes visible and dismisses automatically on `drop` or `dragleave` (`L2-023` AC1).
- [x] Given `architecture-notes.md` (`14.2 KB`) and `studio-select.jpg` (`2.4 MB`) are attached, then both chips appear with `code` and `image` icons, formatted sizes, and `aria-label="Remove <filename>"` buttons, and `Send` enables even with empty prompt text (`L2-023` AC2).
- [x] Given remove is activated on one chip before sending, then only that file leaves the pending attachment list (`L2-023` AC3).
- [x] Given an executable file (`.exe`, `.bat`, `.ps1`, `.cmd`, `.sh`, `.dll`) or a file exceeding `25 MB` (or message `> 100 MB`), then client validation rejects inline and the `.NET` API returns HTTP `400 Bad Request` (`L2-032` AC2).
- [x] Given attached files are sent to `Atlas` (`retry.ts`, `trace.json`), then the deterministic `.NET` simulated reply explicitly acknowledges the file count and names and persists both messages (`L2-040` AC2).

## Definition of done

Mark steps that do not apply as `N/A — <reason>`.

- [x] 1. L1/L2 requirements added or updated
- [x] 2. `docs/journeys.md` updated at start (target journey `J06` and current estimate)
- [x] 3. Magic Patterns design confirmed (UI)
- [x] 4. HTML mocks match the design (UI)
- [x] 5. Shared Angular components library (`projects/tutti-ui`) updated with `TuttiFileUploadComponent` (single source of truth; zero duplication in `tutti-hq-app`)
- [x] 6. Detailed design or notes updated
- [x] 7. Automated tests written and passing
- [x] 8. `docs/journeys.md` updated on completion (verified `Completion %` and updated `Estimate (days)`), requirement and issue statuses updated, pushed to `main`

## Notes

- **Architecture (non-negotiable):** `.NET` ASP.NET Core Web API (`backend/`) + Angular multi-project workspace (`frontend/`: `@tutti/ui` library + `tutti-hq-app`).
- **Scope:** Strictly Magic Patterns (`o23nt8cjBzPcRRCSzVuSa8`); zero sign-in/login/auth; deterministic simulated agents only.
- **Living journeys:** Update [journeys.md](../journeys.md) `Completion %` and `Estimate (days)` on every change.
- **Verification update (2026-12-28):** Extracted `TuttiFileUploadComponent` plus `tuttiClassifyFile`, `tuttiFormatFileSize`, and `tuttiValidateFiles` into `@tutti/ui` as single source of truth (removed inline dropzone/validation duplication from `chat.page.ts`), snapped chip dismiss targets to `var(--target-min)` (`24px`, WCAG 2.5.8), added combined `100 MB` client validation, and added ATDD tests for `L2-023`, `L2-032`, and `L2-040` across `@tutti/ui`, `tutti-hq-app`, and xUnit.
