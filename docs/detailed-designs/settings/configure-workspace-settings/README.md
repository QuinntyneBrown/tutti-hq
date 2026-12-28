# Configure workspace settings

## Overview

The *Settings* screen (`max-w-3xl`) exposes two operator configuration areas: `Appearance` (a single-row radiogroup toggling between `Paper Light` and `Night Dark`, synchronized with the top-bar toggle) and `Trusted folders` (`4 allowed`, seeded with `C:\projects\tutti-hq`, `C:\consulting\northstar-api`, `C:\photos\2026-chen-family`, and `C:\Users\quinn\Documents\LifeStack`), listing each authorized directory in monospace with a `Revoke` action and an `Allow folder` action opening path validation.

This feature provides the vertical slice for persisting appearance preferences without theme flash on reload and adding or removing trusted filesystem folders with canonical path validation, duplicate rejection, path-traversal and OS-directory blocking, append-only audit logging, and immediate synchronization to the `Chat` folder picker and `TrustedFolderGuard`.

## Description

The slice connects `SettingsPage`, `TuttiThemeService`, and `@tutti/ui` controls to `SettingsController`, `WorkspaceSettingsService`, `TrustedFolderGuard`, and `AuditLogService` in `TuttiHq.Api`.

### Frontend — `@tutti/ui` and `projects/tutti-hq-app`

- **`TuttiThemeService`** (`@tutti/ui`) — synchronizes `PaperLight` and `NightDark` selection across `SettingsPage` and `TuttiTopBarComponent`, stores only the non-sensitive theme preference key in `localStorage` for zero-flash startup (zero secrets or internal paths stored in browser storage per `L2-034`), and persists the preference via `SettingsApiClient`.
- **`TuttiInlineFormComponent` and `TuttiToastService`** (`@tutti/ui`) — render the `Add folder` form with inline validation errors and confirmation toasts (`"Added trusted folder: <path>"`, `"Removed <folder>"`).
- **`SettingsPage`** (`projects/tutti-hq-app`) — renders the single-row `Appearance` radiogroup (`Paper Light` / `Night Dark`) and the monospace `Trusted folders` list with individual `Revoke` buttons and an `Allow folder` trigger. Immediately reflects allowlist additions and removals in `WorkspaceStore`, keeping `FolderPickerPopover` in `Chat` synchronized without page reload (`L2-029`).
- **`SettingsApiClient`** (`projects/tutti-hq-app`) — invokes `GET /api/settings`, `PUT /api/settings/theme`, `POST /api/settings/trusted-folders`, and `DELETE /api/settings/trusted-folders/{id}`.

### Backend — `.NET` ASP.NET Core Web API

- **`SettingsController`** (`TuttiHq.Api`) — exposes appearance and trusted folder allowlist endpoints returning sanitized RFC 7807 `ProblemDetails` on invalid paths or server faults (`L2-034`).
- **`WorkspaceSettingsService`** (`TuttiHq.Application`) — updates `WorkspaceSettings.Theme` and validates new folder registrations through `FileSystemPathResolver`: rejects empty, relative, traversal (`..`), UNC network share, OS system directory (`C:\Windows`, `/etc`, `/System`), or duplicate canonical paths with HTTP `400 Bad Request` (`L2-029`, `L2-033`). Writes an append-only `AuditEvent` through `AuditLogService` on every trusted folder addition or removal (`L2-039`).
- **`WorkspaceSettings` and `TrustedFolder`** (`TuttiHq.Domain`) — entities storing the persisted theme preference and canonical trusted folder paths.

### Failure Handling and ATDD Verification

- Removing a trusted folder immediately invalidates that folder in `TrustedFolderGuard`; any subsequent folder-scoped `Chat` request referencing the removed folder receives HTTP `403 Forbidden` (`L2-033`).
- If adding or removing a folder fails on the server, `WorkspaceStore` rolls back optimistic state and surfaces a `danger` toast (`role="alert"`).
- Acceptance tests tagged `// Traces to: L2-002`, `L2-029`, `L2-033`, `L2-034`, and `L2-039` verify Paper Light / Night Dark synchronization across Settings, top bar, and reload, adding `C:\projects\client-app` and seeing it immediately in `Chat`, rejecting relative/`..`/duplicate/system paths, removing a folder and enforcing HTTP `403` in `Chat`, audit event creation, and zero secret leakage in production bundles or browser storage.

## Requirements

The feature realizes the following level-2 (L2) requirements. Each L2 requirement refines a level-1 (L1) requirement, cited by identifier.

| L2 ID | Refines (L1) | Requirement |
|---|---|---|
| `L2-002` | `L1-001` | Appearance changes between Paper Light and Night Dark shall persist via the `.NET` backend and browser storage so reloads initialize in the chosen theme without unstyled flash. |
| `L2-029` | `L1-012` | `Settings` (`max-w-3xl`) shall manage a single-row `Appearance` radiogroup (`Paper Light` / `Night Dark`) and `Trusted folders` (`4` seeded, `Allow folder` with absolute/non-traversal/non-duplicate validation, `Revoke`), persisting via the `.NET` backend and syncing immediately with `Chat`. |
| `L2-033` | `L1-014` | Trusted folder registration shall canonicalize paths and reject traversal (`..`), UNC shares, and OS system directories, and removing a folder shall immediately block folder-scoped `Chat` messages referencing it with HTTP `403`. |
| `L2-034` | `L1-014` | Settings persistence and client storage shall omit server secrets and internal host details and return sanitized RFC 7807 `ProblemDetails` on error. |
| `L2-039` | `L1-016` | Trusted filesystem folder additions and removals shall record append-only audit log entries containing UTC timestamp, operator `"Quinntyne Brown"`, action type, target resource ID, outcome, and correlation ID. |

## Diagrams

### System context

The operator configures workspace appearance and manages the local filesystem allowlist in Tutti HQ.

![C4 system context for configuring workspace settings](diagrams/c4-context.png)

### Containers

`SettingsPage` composes `@tutti/ui` theme services, forms, and toasts, persisting theme and allowlist updates through `TuttiHq.Api` to SQLite and validating paths against the local filesystem.

![C4 container view for configuring workspace settings](diagrams/c4-container.png)

### Components

`SettingsController` delegates theme and trusted-folder commands to `WorkspaceSettingsService`, which validates paths via `FileSystemPathResolver`, commits to `TuttiHqDbContext`, and logs audit events via `AuditLogService`.

![C4 component view for configuring workspace settings](diagrams/c4-component.png)

### Class structure

`WorkspaceSettingsService` updates `WorkspaceSettings` and `TrustedFolder` entities using `IFileSystemPathResolver` and `AuditLogService`.

![Class diagram for configuring workspace settings](diagrams/class-structure.png)

### Behaviour — add and remove a trusted filesystem folder

The operator submits a new trusted folder (`L2-029`, `L2-033`); valid canonical paths commit and write an audit event (`L2-039`), synchronizing immediately to `Chat`, while invalid, duplicate, or traversal paths return inline HTTP `400` errors.

![Sequence diagram for configuring workspace settings](diagrams/sequence-configure-settings.png)
