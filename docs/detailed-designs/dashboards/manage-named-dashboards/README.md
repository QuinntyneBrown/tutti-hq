# Manage named dashboards

## Overview

Tutti HQ organizes operational widgets into multiple *named dashboards* so the operator can separate daily command (`Daily HQ`), software consulting (`Consulting Command`), and photography operations (`Photo Side Hustle`). A *default dashboard* is the dashboard marked with a filled Signal star icon that loads automatically on root entry and when the operator clicks the top-bar brand lockup.

This feature covers the vertical slice for switching among named dashboards, designating a default dashboard, creating a new dashboard inline with three starter cards, renaming the active dashboard, and deleting a dashboard while enforcing the invariant that at least one dashboard exists in the workspace.

## Description

The slice spans the Angular dashboard header controls, `@tutti/ui` overflow menus and inline forms, the `.NET` dashboards endpoints, and the `Dashboard` domain aggregate.

### Frontend — `@tutti/ui` and `projects/tutti-hq-app`

- **`DashboardPage`** (`projects/tutti-hq-app`) — renders the active dashboard `<h1>`, segmented tab switcher with Signal star indicator on the default dashboard, inline `+` creation form, and `...` dashboard actions overflow menu.
- **`TuttiOverflowMenuComponent` and `TuttiConfirmDialogComponent`** (`@tutti/ui`) — provide the quiet `...` dashboard menu (`Set as default` or non-clickable `Default dashboard` indicator, `Rename`, and `Delete` when two or more dashboards exist) and deletion confirmation prompt.
- **`TuttiInlineFormComponent`** (`@tutti/ui`) — renders the inline dashboard creation (`placeholder="Dashboard name…"`) and rename inputs, validates trimmed length `1..60` characters, handles `Escape` cancel, and displays field-level validation messages.
- **`DashboardsApiClient` and `WorkspaceStore`** (`projects/tutti-hq-app`) — call `POST /api/dashboards`, `PATCH /api/dashboards/{id}`, `PUT /api/dashboards/{id}/default`, and `DELETE /api/dashboards/{id}`. On creation, the store selects the new dashboard, activates Edit mode, and triggers a confirmation toast via `TuttiToastService`. On server failure, the store restores the pre-mutation snapshot and surfaces a `danger` toast (`role="alert"`).

### Backend — `.NET` ASP.NET Core Web API

- **`DashboardsController`** (`TuttiHq.Api`) — exposes CRUD and default-selection routes under `/api/dashboards` with model validation returning RFC 7807 HTTP `400 Bad Request` for empty, whitespace-only, or `> 60`-character names or control-character payloads.
- **`DashboardManagementService`** (`TuttiHq.Application`) — orchestrates dashboard creation, renaming, deletion, and default reassignment inside a single `TuttiHqDbContext` transaction.
- **`Dashboard`** (`TuttiHq.Domain`) — aggregate root holding `Id`, `Name`, `IsDefault`, `SortOrder`, and owned `Cards`. Its factory method `CreateWithStarterCards(name)` attaches three starter cards: `Ask Tutti Bot` (`colSpan: 12`), a `Note` card titled after the dashboard (`colSpan: 6`), and `Agents` (`colSpan: 6`). Deleting the final dashboard throws `LastDashboardCannotBeDeletedException`, mapped to HTTP `409 Conflict`. Deleting an active default dashboard reassigns `IsDefault = true` to the first remaining dashboard ordered by `SortOrder`.

### Failure Handling and ATDD Verification

- Attempting to submit `<script>` payloads in a dashboard name strips or rejects forbidden control characters on the server and renders the stored string as escaped text in Angular templates (`L2-032`).
- Acceptance tests tagged `// Traces to: L2-008`, `L2-009`, `L2-010`, `L2-032`, and `L2-037` verify default star switching, starter-card seeding on create, Edit mode activation after create, omission of `Delete` when one dashboard remains, persistence across reload, and optimistic rollback on HTTP `500`.

## Requirements

The feature realizes the following level-2 (L2) requirements. Each L2 requirement refines a level-1 (L1) requirement, cited by identifier.

| L2 ID | Refines (L1) | Requirement |
|---|---|---|
| `L2-008` | `L1-003` | The dashboard header shall render a segmented switcher listing all named dashboards with a filled Signal star on the default dashboard and shall allow setting any non-default dashboard as default via the `...` overflow menu. |
| `L2-009` | `L1-003` | Activating `+` in the dashboard switcher shall open an inline creation form (`1..60` trimmed characters) that creates a dashboard seeded with `Ask Tutti Bot` (`12`), a named `Note` (`6`), and `Agents` (`6`), selects it, activates Edit mode, and shows a confirmation toast. |
| `L2-010` | `L1-003` | The `...` dashboard menu shall support renaming (`1..60` trimmed characters) and confirmed deletion while disallowing deletion of the last remaining dashboard and reassigning default status when the default dashboard is deleted. |
| `L2-032` | `L1-014` | Dashboard names shall be validated client-side and server-side for length (`1..60`) and forbidden control characters and rendered strictly as escaped text to prevent XSS. |
| `L2-037` | `L1-016` | Named dashboard mutations shall persist durably via the `.NET` API and roll back optimistic UI state with a `danger` toast on server failure. |

## Diagrams

### System context

The operator manages multiple named dashboards inside Tutti HQ with durable local persistence.

![C4 system context for managing named dashboards](diagrams/c4-context.png)

### Containers

`DashboardPage` uses `@tutti/ui` menus and inline forms and calls `TuttiHq.Api`, which persists dashboard aggregates in SQLite.

![C4 container view for managing named dashboards](diagrams/c4-container.png)

### Components

`DashboardsController` delegates create, rename, set-default, and delete commands to `DashboardManagementService`, which enforces invariants on the `Dashboard` entity before committing through `TuttiHqDbContext`.

![C4 component view for managing named dashboards](diagrams/c4-component.png)

### Class structure

`DashboardManagementService` coordinates `Dashboard` aggregates and `DashboardCard` starter instances, while `DashboardPage` consumes `DashboardsApiClient` and `@tutti/ui` controls.

![Class diagram for managing named dashboards](diagrams/class-structure.png)

### Behaviour — create, rename, and delete a named dashboard

The operator creates or deletes a named dashboard; the backend validates name constraints (`L2-009`, `L2-032`) or enforces the minimum-one invariant (`L2-010`) and commits atomically, while the client rolls back on error (`L2-037`).

![Sequence diagram for managing named dashboards](diagrams/sequence-manage-dashboards.png)
