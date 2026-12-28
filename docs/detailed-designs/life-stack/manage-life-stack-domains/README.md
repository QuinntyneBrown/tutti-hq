# Manage Life Stack domains

## Overview

A *Life Stack domain* is one of seven personal life areas managed in Tutti HQ: `Wife and Kids`, `Photography`, `Software Consulting`, `Health`, `Nutrition`, `Shopping`, and `Finance and Saving`.

This feature provides the vertical slice for the metric-first `Life Stack` overview grid (`.hq-domain-card-v2`) and the six bespoke non-family domain workspaces (`Photography`, `Software Consulting`, `Health`, `Nutrition`, `Shopping`, and `Finance and Saving`). The overview displays each domain's icon, title, and live headline KPI (`$528.00`, `$3,850.00`, `32.5 / 36h`, `4 / 5`, `165 / 185g`, `7 items`, `34.2%`) using sibling overlay links with zero nested interactive controls and zero agent labels. Each bespoke domain workspace pairs a `StatHero` metric band with a filterable, 5-row paginated `DisclosureList` (`1–5 of N`) and domain-specific primary actions (`Book shoot`, `Log hours`, `Log workout`, `+0.5L` water, `Clear bought` with `Undo`, `Record transfer`). Zero dedicated agent cards or in-page chat controls appear anywhere inside Life Stack (`L2-018`, `L2-019`, `L2-048`).

## Description

The slice connects the Life Stack Angular pages and `@tutti/ui` `StatHero` and `DisclosureList` primitives to `LifeStackController` and `LifeStackService` in `TuttiHq.Api`.

### Frontend — `projects/tutti-hq-app` and `@tutti/ui`

- **`LifeStackOverviewPage`** — renders all `7` domains in fixed order inside a responsive `.hq-domain-card-v2` grid (`1` col XS `<576px`, `2` cols SM/MD `>=576px`, `3` cols XL `>=1200px`). Each card uses a sibling overlay link (`<a routerLink="/life-stack/:domainSlug">`) displaying its live tabular monospace KPI from `WorkspaceStore`, ensuring zero nested interactive controls (`L2-018`, `L2-038`).
- **`LifeStackDomainPage`** — renders the clickable `Life Stack` breadcrumb, domain icon (`shrink-0` on mobile), `<h1>` title, domain header action button, `StatHero` KPI band, filter pills, and 5-row paginated `DisclosureList` (`1–5 of N`) tailored to each of the six bespoke domains (`Photography` shoot pipeline + `Book shoot` + `ConfirmDeleteDialog`, `Software Consulting` billable hours/PRs/invoices + `Log hours`, `Health` workouts/checkups + `Log workout`, `Nutrition` protein/kcal/water `+0.5L` + weeknight dinners, `Shopping` checkable store list + `Clear bought` + `Undo` toast, `Finance and Saving` Q4 savings rate/tax reserves/subscriptions + `Record transfer`). Zero `Chat with <Agent>`, `Dedicated agent`, or `Ask <Agent>` controls appear on any Life Stack page.
- **`TuttiStatHeroComponent`, `TuttiDisclosureListComponent`, `TuttiInlineFormComponent`, `TuttiDialogComponent`, and `TuttiStateFrameComponent`** (`@tutti/ui`) — provide the metric summary band, progressive-disclosure rows, inline validated add forms, confirmed delete dialogs, and accessible loading/empty/error states with `Retry`.
- **`LifeStackApiClient`** — invokes implemented routes `GET /api/life-areas/{id}/tasks`, `POST /api/life-areas/{id}/tasks`, and `PATCH /api/life-areas/{id}/tasks/{taskId}`, with bespoke domain entry creation/deletion (`POST /api/life-areas/{id}/entries`, `DELETE /api/life-areas/{id}/entries/{entryId}`) tracked as **Planned v2** in `api-contract.md`.

### Backend — `.NET` ASP.NET Core Web API

- **`LifeStackController`** (`TuttiHq.Api`) — exposes domain read and task mutation routes under `/api/life-areas`.
- **`LifeStackService`** (`TuttiHq.Application`) — validates input text (`1..500` trimmed characters, zero forbidden control characters), prepends new incomplete `WorkspaceTask` rows, toggles completion flags, and commits through `TuttiHqDbContext`.
- **`LifeArea` and `WorkspaceTask`** (`TuttiHq.Domain`) — domain entities storing domain slug, category, tagline, highlight label and value, next milestone, and ordered `WorkspaceTask` rows with optional monospace due date and completion flag. Planned v2 bespoke entry entities remain `<TO SUPPLY>` pending backend slice implementation.

### Failure Handling and ATDD Verification

- Submitting an empty, whitespace-only, or `> 500`-character item blocks submission with an inline validation error client-side and HTTP `400 Bad Request` RFC 7807 `ProblemDetails` server-side (`L2-019`, `L2-032`).
- User-supplied titles containing HTML or script strings render strictly as escaped literal text in Angular templates (`L2-032`).
- If toggling or mutating an item fails on the server, `WorkspaceStore` reverts the UI state and live KPI to the previous snapshot and displays a `danger` toast (`role="alert"`) (`L2-037`).
- Acceptance tests tagged `// Traces to: L2-018`, `L2-019`, `L2-030`, `L2-032`, `L2-037`, and `L2-048` verify the 7-domain ordering, metric-first KPI updates, bespoke domain actions (`+0.5L` water, `Clear bought` + `Undo`), zero agent/chat UI, XSS escaping, responsive column transitions, and rollback on failure.

## Requirements

The feature realizes the following level-2 (L2) requirements. Each L2 requirement refines a level-1 (L1) requirement, cited by identifier.

| L2 ID | Refines (L1) | Requirement |
|---|---|---|
| `L2-018` | `L1-006` | The `Life Stack` overview shall display all `7` domains in a metric-first `.hq-domain-card-v2` grid with live KPIs, sibling overlay links, zero nested interactive controls, and zero agent labels. |
| `L2-019` | `L1-006` | Selecting a domain shall open its workspace with `Life Stack` breadcrumb, header action trigger, `StatHero` summary band, and filterable paginated `DisclosureList` records, with zero dedicated agent or chat UI. |
| `L2-030` | `L1-013` | `Life Stack` views shall adapt across XS (`1` col), SM/MD (`2` cols), LG (`StatHero` + `DisclosureList` single stage), and XL (`3` cols overview) with zero horizontal overflow. |
| `L2-032` | `L1-014` | Domain items shall enforce `1..500` trimmed character bounds client-side and server-side and render strictly as escaped text to prevent XSS. |
| `L2-037` | `L1-016` | Domain mutations shall persist durably via the `.NET` API, expose `loading`/`empty`/`error` states with `Retry`, and roll back optimistic UI updates with a `danger` toast on error. |
| `L2-048` | `L1-006` | The `6` non-family Life Stack domains (`Photography`, `Software Consulting`, `Health`, `Nutrition`, `Shopping`, `Finance and Saving`) shall render bespoke `StatHero` metrics, filterable 5-row paginated `DisclosureList` records, and domain-specific actions with zero agent or chat UI. |

## Diagrams

### System context

The operator monitors KPIs and manages domain records across all seven Life Stack domains inside Tutti HQ.

![C4 system context for managing Life Stack domains](diagrams/c4-context.png)

### Containers

The Life Stack Angular pages compose `@tutti/ui` `StatHero`, `DisclosureList`, and dialog primitives and persist domain mutations through `TuttiHq.Api` to SQLite.

![C4 container view for managing Life Stack domains](diagrams/c4-container.png)

### Components

`LifeStackDomainPage` updates `WorkspaceStore` and calls `LifeStackController`, which delegates validation and persistence to `LifeStackService`, `LifeArea`, and `WorkspaceTask`.

![C4 component view for managing Life Stack domains](diagrams/c4-component.png)

### Class structure

`LifeArea` owns ordered `WorkspaceTask` entries and exposes domain KPI metadata, managed by `LifeStackService` (no agent references).

![Class diagram for managing Life Stack domains](diagrams/class-structure.png)

### Behaviour — add and toggle a domain item

The operator prepends a new domain item (`L2-019`, `L2-032`) and toggles completion with optimistic update and rollback on server error (`L2-018`, `L2-037`).

![Sequence diagram for managing Life Stack domain priorities](diagrams/sequence-life-stack-priorities.png)
