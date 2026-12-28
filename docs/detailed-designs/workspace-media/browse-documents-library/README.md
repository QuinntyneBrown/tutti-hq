# Browse documents library

## Overview

The *Documents* library gives the operator a single searchable list of workspace documents — proposals, meeting recaps, photography shoot guides, family plans, and financial reports — seeded with the five canonical Magic Patterns documents (`March Break Family Cabin Shortlist`, consulting proposals, architecture recaps, shoot guides, and tax reports).

This feature provides the vertical slice for listing documents in a clean bordered table/list surface with type badges, excerpts, domain labels, authoring agent attribution (`Drafted with <Agent>`), and monospace updated timestamps, performing real-time case-insensitive search across title and domain within `<= 150 ms` (p95) at `1,000` documents, handling zero-match queries with a one-click clear control, and opening documents via click or keyboard (`Enter` / `Space`) while preserving the active search filter.

## Description

The slice connects `DocumentsLibraryPage` and `@tutti/ui` controls to `DocumentsController` and `DocumentsQueryService` in `TuttiHq.Api`.

### Frontend — `@tutti/ui` and `projects/tutti-hq-app`

- **`TuttiStatusBadgeComponent` and `TuttiStateFrameComponent`** (`@tutti/ui`) — display document type badges (`Proposal`, `Recap`, `Shoot Guide`, `Plan`, `Report`) and accessible loading (`aria-busy="true"`), empty, and error states with `Retry`.
- **`DocumentsLibraryPage`** (`projects/tutti-hq-app`) — renders the search input (`placeholder="Filter documents…"`) and bordered document rows. Uses client-side filtering for small datasets and debounced paginated/virtualized queries (`@angular/cdk/scrolling` when `> 50` items) so searching `1,000` documents stays within `<= 150 ms` (p95) without blocking typing (`L2-036`). Renders a no-results state with a one-click clear-search button when zero matches return (`L2-027`). Clicking or pressing `Enter` / `Space` on a row opens the document via `MediaApiClient`, triggers toast `"Opened \"<title>\""`, and preserves the current search query (`L2-027`).
- **`MediaApiClient`** (`projects/tutti-hq-app`) — calls `GET /api/documents?query=&page=&pageSize=` and `POST /api/documents/{id}/open`.

### Backend — `.NET` ASP.NET Core Web API

- **`DocumentsController`** (`TuttiHq.Api`) — exposes indexed, case-insensitive document listing (`query`, `page`, `pageSize`) and document open endpoints.
- **`DocumentsQueryService`** (`TuttiHq.Application`) — applies SQLite case-insensitive `LIKE` matching across `Title` and `Domain` with indexed ordering on `UpdatedAtUtc`, returning paginated `PagedResult<WorkspaceDocumentDto>`, and records open timestamps on `OpenDocumentAsync`.
- **`WorkspaceDocument`** (`TuttiHq.Domain`) — entity holding `Id`, `Title`, `DocumentType`, `Excerpt`, `Domain`, `AuthorAgentName`, `UpdatedLabel`, and `UpdatedAtUtc`.

### Failure Handling and ATDD Verification

- When `GET /api/documents` returns HTTP `500` or times out, `DocumentsLibraryPage` renders `TuttiStateFrameComponent` in error mode with a working `Retry` button (`L2-037`).
- Acceptance tests tagged `// Traces to: L2-027`, `L2-036`, and `L2-037` verify live `"cabin"` filtering to `"March Break Family Cabin Shortlist"`, no-results clear-search reset, `Enter`/`Space` open preserving the search query and showing toast `"Opened \"<title>\""`, `1,000`-document search latency `<= 150 ms` (p95) with pagination/virtualization, and error/retry recovery.

## Requirements

The feature realizes the following level-2 (L2) requirements. Each L2 requirement refines a level-1 (L1) requirement, cited by identifier.

| L2 ID | Refines (L1) | Requirement |
|---|---|---|
| `L2-027` | `L1-010` | `Documents` shall render the bordered documents list with type badge, excerpt, domain, `Drafted with <Agent>`, and monospace timestamp, filter case-insensitively across title and domain in real time with a no-results clear button, and open rows on click or `Enter`/`Space` with toast `"Opened \"<title>\""` while preserving the query. |
| `L2-036` | `L1-015` | `Documents` search shall return results in `<= 150 ms` (p95) at `1,000` documents without blocking typing and paginate or virtualize lists exceeding `50` items. |
| `L2-037` | `L1-016` | `Documents` shall load persisted data from the `.NET` API and provide accessible `loading`, `empty`, and `error` states with a functional `Retry` control. |

## Diagrams

### System context

The operator searches and opens workspace documents inside Tutti HQ.

![C4 system context for browsing the documents library](diagrams/c4-context.png)

### Containers

`DocumentsLibraryPage` uses `@tutti/ui` badges, state frames, and toasts and queries `TuttiHq.Api` backed by SQLite.

![C4 container view for browsing the documents library](diagrams/c4-container.png)

### Components

`DocumentsController` delegates filtered, paginated queries and open actions to `DocumentsQueryService` against `TuttiHqDbContext`.

![C4 component view for browsing the documents library](diagrams/c4-component.png)

### Class structure

`DocumentsQueryService` queries `WorkspaceDocument` records typed by `WorkspaceDocumentType` and returns paginated results.

![Class diagram for browsing the documents library](diagrams/class-structure.png)

### Behaviour — filter documents in real time and open selection

The operator types a search filter (`L2-027`, `L2-036`), activates a matching row via click or keyboard, and receives `"Opened \"<title>\""` while the search query stays intact.

![Sequence diagram for browsing and opening documents](diagrams/sequence-browse-documents.png)
