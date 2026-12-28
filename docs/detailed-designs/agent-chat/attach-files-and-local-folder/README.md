# Attach files and local folder

## Overview

In Tutti HQ's `Chat` workspace, the operator supplies rich context to simulated specialist agents through two mechanisms: multi-file attachments (uploaded via file picker or full-canvas drag-and-drop) and a *trusted local working folder* selected from the operator's `Settings` allowlist.

Because file uploads and local filesystem paths represent primary security boundaries (OWASP A01/A03), this feature pairs responsive frontend attachment controls with strict `.NET` backend enforcement: extension and MIME allowlisting, per-file (`25 MB`) and per-message (`100 MB`) size limits, executable rejection, canonical path resolution (`Path.GetFullPath` + symlink resolution), unconditional denial of path traversal (`..`), network shares, and OS system directories, and append-only security audit logging.

- **attachment category** — visual classification derived from file extension: `image` (`.png`, `.jpg`, `.jpeg`, `.webp`, `.raw`, `.cr3`, `.arw`), `code` (`.ts`, `.tsx`, `.js`, `.py`, `.cs`, `.json`, `.md`), `data` (`.csv`, `.xlsx`, `.pdf`), or `doc` (other permitted documents)
- **trusted folder guard** — `.NET` security service (`TrustedFolderGuard`) that canonicalizes requested paths and ensures strict containment within an active `TrustedFolder` root registered in `Settings`

## Description

The slice connects `ChatDropOverlay`, `FolderPickerPopover`, and `@tutti/ui` chips to `AttachmentValidationService`, `TrustedFolderGuard`, and `AuditLogService` in `TuttiHq.Api`.

### Frontend — `@tutti/ui` and `projects/tutti-hq-app`

- **`TuttiAttachmentChipComponent` and `TuttiPopoverComponent`** (`@tutti/ui`) — render removable attachment chips displaying category icon, filename, formatted size (`B`, `KB`, `MB`), and accessible remove button (`aria-label="Remove <filename>"`), plus the removable monospace working-folder chip (`aria-label="Remove working folder"`) and the `Add folder` popover.
- **`ChatDropOverlay`** (`projects/tutti-hq-app`) — monitors `dragenter`, `dragover`, `dragleave`, and `drop` across the full `Chat` canvas, rendering a high-contrast dashed overlay (`"Drop files to attach"`) while files hover and dismissing automatically upon drop or exit.
- **`ChatComposerPanel`** (`projects/tutti-hq-app`) — wires the `Attach files` button to a hidden `<input type="file" multiple>`, performs immediate client-side extension and `25 MB` / `100 MB` checks, enables `Send` whenever at least one valid attachment is queued even if prompt text is empty (`L2-023`), and sends multipart metadata or uploads to `ChatApiClient`.
- **`FolderPickerPopover`** (`projects/tutti-hq-app`) — populates preset buttons directly from `WorkspaceStore`'s synchronized `Trusted filesystem folders` list and offers a custom path input (`Use folder`). Selecting a valid folder displays toast `"Working folder set: <path>"`; submitting an empty, relative, or non-allowlisted path displays an inline error without changing the active working folder (`L2-024`).

### Backend — `.NET` ASP.NET Core Web API

- **`ChatController`** (`TuttiHq.Api`) — exposes `POST /api/conversations/validate-folder` and accepts attachments plus `workingFolderPath` on `POST /api/conversations/{id}/messages`. Uploaded files are stored outside the web root with generated opaque identifiers and are never served as executable content from the web origin (`L2-032`).
- **`AttachmentValidationService`** (`TuttiHq.Application`) — enforces `<= 25 MB` per file, `<= 100 MB` combined per message, verifies extension + MIME allowlist, and rejects executable payloads (`.exe`, `.bat`, `.cmd`, `.ps1`, `.sh`, `.dll`) with HTTP `400 Bad Request` (`ProblemDetails`).
- **`TrustedFolderGuard` and `FileSystemPathResolver`** (`TuttiHq.Application` / `TuttiHq.Infrastructure`) — canonicalize both the requested path and every active `TrustedFolder` via `Path.GetFullPath`, resolve symbolic links (`File.ResolveLinkTarget` / `Directory.ResolveLinkTarget`), reject any path containing `..` traversal, UNC network prefixes (`\\server\share`), OS system directories (`C:\Windows`, `/etc`, `/System`), or resolved targets escaping all active trusted roots with HTTP `403 Forbidden`, and log a security `AuditEvent` through `AuditLogService` (`L2-033`, `L2-039`).
- **Telemetry on folder-scoped runs** — `ConversationService` records structured telemetry (agent ID, canonical working folder, duration in milliseconds, success/error outcome) and appends an `AuditEvent` whenever a simulated agent executes with a local folder context (`L2-039`).

### Failure Handling and ATDD Verification

- If an operator removes a folder in `Settings` while an existing `Chat` conversation still references it, the next folder-scoped message receives HTTP `403 Forbidden` with a trusted-folder policy error until a currently trusted folder is chosen (`L2-033`).
- Acceptance tests tagged `// Traces to: L2-023`, `L2-024`, `L2-032`, `L2-033`, and `L2-039` verify drag-and-drop overlay lifecycle, category classification (`image`/`code`/`data`/`doc`), attachment removal, `.exe`/`.ps1` and `> 25 MB` HTTP `400` rejection, `C:\projects\tutti-hq\..\..\Windows\System32` and symlink-escape HTTP `403` rejection with audit log creation, removed-folder `403` enforcement, and structured folder-run telemetry.

## Requirements

The feature realizes the following level-2 (L2) requirements. Each L2 requirement refines a level-1 (L1) requirement, cited by identifier.

| L2 ID | Refines (L1) | Requirement |
|---|---|---|
| `L2-023` | `L1-008` | `Chat` shall support multi-file attachments via picker and full-canvas drag-and-drop (`"Drop files to attach"`), classifying files into `image`, `code`, `data`, or `doc` with formatted sizes and removable chips (`aria-label="Remove <filename>"`). |
| `L2-024` | `L1-008` | `Chat` shall provide an `Add folder` popover listing trusted folders from `Settings` plus a custom path input (`Use folder`), attaching a removable monospace folder chip and scoping simulated runs strictly to that allowlisted folder. |
| `L2-032` | `L1-014` | Uploaded `Chat` files shall enforce `25 MB` per-file and `100 MB` per-message limits, validate extensions and MIME types, reject executables (`.exe`, `.bat`, `.cmd`, `.ps1`, `.sh`, `.dll`) with HTTP `400`, and never serve uploads as executable web content. |
| `L2-033` | `L1-014` | Every folder-scoped request shall canonicalize paths and symlinks in the `.NET` backend and reject `..` traversal, symlink escapes, UNC shares, OS system directories, and removed/unallowlisted folders with HTTP `403 Forbidden` and a security audit event. |
| `L2-039` | `L1-016` | The `.NET` backend shall record append-only security audit events for rejected folder requests and structured telemetry (agent ID, working folder, duration in milliseconds, status) for folder-scoped simulated agent runs. |

## Diagrams

### System context

The operator attaches local files and selects an allowlisted local filesystem directory for simulated agent context inside Tutti HQ.

![C4 system context for attaching files and local folder](diagrams/c4-context.png)

### Containers

`ChatComposerPanel` and `FolderPickerPopover` reuse `@tutti/ui` chips and popovers while `TuttiHq.Api` enforces upload limits and `TrustedFolderGuard` checks against the local filesystem and SQLite allowlist.

![C4 container view for attaching files and local folder](diagrams/c4-container.png)

### Components

`ChatController` runs `AttachmentValidationService` and `TrustedFolderGuard` before `ConversationService` invokes `SimulatedAgentEngine`, recording security rejections and folder-scoped runs via `AuditLogService`.

![C4 component view for attaching files and local folder](diagrams/c4-component.png)

### Class structure

`AttachmentValidationService` classifies `MessageAttachment` by `AttachmentCategory`, while `TrustedFolderGuard` delegates path and symlink resolution to `FileSystemPathResolver` against `TrustedFolder` records.

![Class diagram for attaching files and local folder](diagrams/class-structure.png)

### Behaviour — validate attachments and trusted working folder on submit

The operator attaches files and binds a local working folder (`L2-023`, `L2-024`); the backend rejects executables (`400`, `L2-032`) and untrusted or traversal paths (`403` + audit event, `L2-033`, `L2-039`) before passing validated context to `SimulatedAgentEngine`.

![Sequence diagram for validating chat attachments and trusted folder](diagrams/sequence-attach-context.png)
