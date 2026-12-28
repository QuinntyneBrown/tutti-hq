# Browse documents library

## Overview

The *Documents* library gives the operator a single searchable, paginated list (`1–5 of 7`) of workspace documents — proposals, meeting recaps, photography shoot guides, family plans, and financial reports — seeded with the seven canonical Magic Patterns documents (including `March Break Family Cabin Shortlist`).

This feature provides the vertical slice for displaying documents with domain filter tabs (`All`, `Consulting`, `Photography`, `Family`, `Finance`), performing real-time case-insensitive search across title and domain within `<= 150 ms` (p95) at `1,000` documents, handling zero-match queries with a one-click clear control, expanding rows into an inline reader showing `summary`, `keyFacts`, monospace file path, `Copy`, `Discuss`, and `Delete` (backed by `ConfirmDeleteDialog` and an `Undo` toast).

## Description

The slice connects `DocumentsLibraryPage` and `@tutti/ui` controls to `DocumentsController` and `DocumentsQueryService` in `TuttiHq.Api`.

### Frontend — `@tutti/ui` and `projects/tutti-hq-app`

- **`TuttiStatusBadgeComponent`, `TuttiFilterChipComponent`, `TuttiPaginationComponent`, `TuttiDialogComponent`, `TuttiToastService`, and `TuttiStateFrameComponent`** (`@tutti/ui`) — display document type badges (`Proposal`, `Recap`, `Shoot Guide`, `Plan`, `Report`), domain filter tabs, 5-row pagination (`1–5 of 7`), `ConfirmDeleteDialog`, `Undo`-capable confirmation toasts (`--color-toast-action`), and accessible loading (`aria-busy="true"`), empty, and error states with `Retry`.
- **`DocumentsLibraryPage`** (`projects/tutti-hq-app`) — renders the search input (`placeholder="Filter documents…"`) and bordered document rows. Uses client-side filtering for small datasets and debounced paginated/virtualized queries (`@angular/cdk/scrolling` when `> 50` items) so searching `1,000` documents stays within `<= 150 ms` (p95) without blocking typing (`L2-036`). Renders a no-results state with a one-click clear-search button when zero matches return (`L2-027`). Clicking or pressing `Enter` / `Space` on a row toggles the expandable inline reader displaying `summary`, `keyFacts`, monospace path, `Copy`, `Discuss`, and `Delete` while preserving the active search query (`L2-027`).
- **`MediaApiClient`** (`projects/tutti-hq-app`) — calls `GET /api/documents?query=&page=&pageSize=` and `POST /api/documents/{id}/open`; document deletion and undo restore (`DELETE /api/documents/{id}`, `POST /api/documents/{id}/restore`) are tracked as **Planned v2** in `api-contract.md`.

### Backend — `.NET` ASP.NET Core Web API

- **`DocumentsController`** (`TuttiHq.Api`) — exposes indexed, case-insensitive document listing (`query`, `page`, `pageSize`) and document open endpoints.
- **`DocumentsQueryService`** (`TuttiHq.Application`) — applies SQLite case-insensitive `LIKE` matching across `Title` and `Domain` with indexed ordering on `UpdatedAtUtc`, returning paginated `PagedResult<WorkspaceDocumentDto>`, and records open timestamps on `OpenDocumentAsync`.
- **`WorkspaceDocument`** (`TuttiHq.Domain`) — entity holding `Id`, `Title`, `DocumentType`, `Excerpt`, `Domain`, `AuthorAgentName`, `UpdatedLabel`, and `UpdatedAtUtc` (inline reader fields `Summary`, `KeyFacts`, and `FilePath` tracked as `<TO SUPPLY>` for Planned v2).

### Failure Handling and ATDD Verification

- When `GET /api/documents` returns HTTP `500` or times out, `DocumentsLibraryPage` renders `TuttiStateFrameComponent` in error mode with a working `Retry` button (`L2-037`).
- Cancelling or pressing `Escape` in `ConfirmDeleteDialog` closes the overlay with zero state mutation; confirming deletion surfaces an `Undo` toast that restores the document if clicked (`L2-027`, `L2-049`).
- Acceptance tests tagged `// Traces to: L2-027`, `L2-036`, and `L2-037` verify `1–5 of 7` pagination, domain filter tabs, live `"cabin"` filtering to `"March Break Family Cabin Shortlist"`, no-results clear-search reset, inline reader expansion (`summary`, `keyFacts`, path, `Copy`, `Discuss`, `Delete`), `Undo` restore, `1,000`-document search latency `<= 150 ms` (p95), and error/retry recovery.

## Requirements

The feature realizes the following level-2 (L2) requirements. Each L2 requirement refines a level-1 (L1) requirement, cited by identifier.

| L2 ID | Refines (L1) | Requirement |
|---|---|---|
| `L2-027` | `L1-010` | `Documents` shall render `7` seeded documents (`1–5 of 7` paginated) with domain filter tabs, live case-insensitive search, expandable inline reader (`summary`, `keyFacts`, monospace path, `Copy`, `Discuss`, `Delete`), `ConfirmDeleteDialog`, and `Undo` toast restoration while preserving the active query. |
| `L2-036` | `L1-015` | `Documents` search shall return results in `<= 150 ms` (p95) at `1,000` documents without blocking typing and paginate or virtualize lists exceeding `50` items. |
| `L2-037` | `L1-016` | `Documents` shall load persisted data from the `.NET` API and provide accessible `loading`, `empty`, and `error` states with a functional `Retry` control. |

## Diagrams

### System context

The operator searches, filters, reads inline, and manages workspace documents inside Tutti HQ.

![C4 system context for browsing the documents library](diagrams/c4-context.png)

### Containers

`DocumentsLibraryPage` uses `@tutti/ui` filter tabs, pagination, dialogs, state frames, and `Undo` toasts and queries `TuttiHq.Api` backed by SQLite.

![C4 container view for browsing the documents library](diagrams/c4-container.png)

### Components

`DocumentsController` delegates filtered, paginated queries and open actions to `DocumentsQueryService` against `TuttiHqDbContext`.

![C4 component view for browsing the documents library](diagrams/c4-component.png)

### Class structure

`DocumentsQueryService` queries `WorkspaceDocument` records typed by `WorkspaceDocumentType` and returns paginated results.

![Class diagram for browsing the documents library](diagrams/class-structure.png)

### Behaviour — filter documents, expand inline reader, and delete with undo

The operator filters documents (`L2-027`, `L2-036`), expands a row into the inline reader, and confirms deletion with an `Undo` toast while the search query stays intact.

![Sequence diagram for browsing and opening documents](diagrams/sequence-browse-documents.png)
