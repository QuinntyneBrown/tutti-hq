# Author dashboard grid

## Overview

Each named dashboard in Tutti HQ lays out operational cards on a responsive 12-column desktop grid (`>=992px`). The grid operates in two modes: *Live mode* for calm daily execution and *Edit mode* for direct layout customization.

This feature delivers the vertical slice for toggling `Live` and `Edit` modes, rendering quiet unnumbered 12-column guide columns in Edit mode per `AGENTS.md`, adding new cards from the circular Signal floating action button (FAB) menu listing all 8 templates, editing card titles and freeform note bodies inline, deleting cards through the quiet `...` card overflow menu, and performing direct pointer drag-to-reorder and right-edge drag-to-resize clamped strictly to `colSpan` `3..12` at `>= 60 fps`.

- **card template** — predefined operational widget blueprint (`Ask Tutti Bot`, `Meetings`, `Approvals`, `Scheduled work`, `Life Stack`, `Agents`, `Telemetry`, `Note`) paired with a default column span
- **direct manipulation** — layout positioning via drag grip handle and horizontal right-edge resize handle without stepper (`+`/`-`/arrow) buttons

## Description

The slice separates reusable surface primitives in `@tutti/ui` from grid interaction logic in `projects/tutti-hq-app` and durable layout persistence in `TuttiHq.Api`.

### Frontend — `@tutti/ui` Shared Components Library

- **`TuttiCardShellComponent`** — renders the bordered card surface, optional Edit-mode dashed outline and Signal target ring, drag grip handle, right-edge resize separator (`role="separator"`, `aria-orientation="vertical"`, `aria-label="Resize <title>"`), and quiet `...` overflow trigger (`opacity: 0` at rest in Live mode, revealed on hover, focus, or menu open; always visible in Edit mode).
- **`TuttiOverflowMenuComponent`** — renders card actions (`Edit`, `Delete`) with keyboard navigation and `Escape` / outside-click dismissal.
- **`TuttiFabMenuComponent`** — fixed bottom-right circular Signal FAB (`56x56px`) whose `+` icon rotates 45 degrees when open (`aria-expanded="true"`), exposing `role="menu"` (`aria-label="Add card"`) with all 8 `menuitem` templates and their default spans (`Ask Tutti Bot`: 12, `Meetings`: 6, `Approvals`: 6, `Scheduled work`: 6, `Life Stack`: 6, `Agents`: 6, `Telemetry`: 12, `Note`: 4).

### Frontend — `projects/tutti-hq-app`

- **`DashboardGridView`** — renders the `Live` / `Edit` segmented toggle, 12 unnumbered quiet guide columns in Edit mode (`>=992px`, zero column numbers or card-count labels per `AGENTS.md`), and CSS Grid tracks (`grid-template-columns: repeat(12, minmax(0, 1fr))` on `>=992px`, single column on `<992px`).
- **`GridPointerController`** — processes pointer-move events inside `requestAnimationFrame` to maintain `>= 60 fps` (`<= 16.7 ms` frame budget) during horizontal resize, computes integer column snaps clamped to `[3, 12]`, suppresses card dragging while inline title editing is active so text selection works normally, and commits the final order or `colSpan` on drop or pointer release.
- **`DashboardsApiClient`** — calls `POST /api/dashboards/{id}/cards`, `PATCH /api/dashboards/{id}/cards/{cardId}`, `DELETE /api/dashboards/{id}/cards/{cardId}`, and `PUT /api/dashboards/{id}/layout`.

### Backend — `.NET` ASP.NET Core Web API

- **`DashboardsController`** (`TuttiHq.Api`) — exposes card creation, inline card editing, card deletion, and atomic batch layout persistence endpoints.
- **`DashboardGridService`** (`TuttiHq.Application`) — validates template type, card title (`1..80` trimmed characters), note body (`<= 10000` characters), and `colSpan` (`3..12`), updates positions contiguously (`0..N-1`), and saves changes in one unit of work.
- **`DashboardCard`** (`TuttiHq.Domain`) — domain entity enforcing `ColSpan` clamping (`3..12`) and non-empty trimmed title invariants.

### Failure Handling and ATDD Verification

- Switching from `Edit` to `Live` commits or closes inline editing, closes open card menus, and hides grid guides and drag handles (`L2-011`).
- Clearing a card title to blank or whitespace during inline editing shows an inline validation error and restores the previous title (`L2-013`).
- If layout persistence fails on pointer release or drop, `WorkspaceStore` reverts the card order and `colSpan` to the pre-drag snapshot and displays a `danger` toast (`L2-037`).
- Acceptance tests tagged `// Traces to: L2-003`, `L2-011`, `L2-012`, `L2-013`, `L2-014`, and `L2-035` verify zero column numbers or stepper buttons, 8 FAB templates, inline Note editing persistence, drag reorder and resize clamping (`3..12`), disabled dragging during text edit, and `>= 60 fps` pointer resize frame budget.

## Requirements

The feature realizes the following level-2 (L2) requirements. Each L2 requirement refines a level-1 (L1) requirement, cited by identifier.

| L2 ID | Refines (L1) | Requirement |
|---|---|---|
| `L2-003` | `L1-001` | Edit mode shall display 12 unnumbered guide columns with zero column numbers, zero meta banners, direct drag and resize handles (zero stepper buttons), and quiet Live-mode card overflow triggers. |
| `L2-011` | `L1-004` | The dashboard header shall provide a `Live` / `Edit` toggle on a 12-column desktop grid (`colSpan` `3..12`), and switching to `Live` shall close card menus, exit inline editing, and hide Edit chrome. |
| `L2-012` | `L1-004` | A circular Signal FAB (`56x56px`) shall toggle `role="menu"` listing all 8 card templates with default column spans and append the selected card via the `.NET` backend with a confirmation toast. |
| `L2-013` | `L1-004` | Every card shall expose a `...` menu (`Edit`, `Delete`), where `Edit` enters Edit mode and focuses inline title (`1..80` trimmed characters) and Note body inputs, and `Delete` removes the card persistently. |
| `L2-014` | `L1-004` | In Edit mode, cards shall support direct drag-to-reorder and right-edge pointer drag-to-resize (`role="separator"`, `aria-orientation="vertical"`) snapped to integer columns `[3, 12]` with Signal ring feedback and disabled dragging during inline text edit. |
| `L2-035` | `L1-015` | Card drag-to-reorder and drag-to-resize pointer updates shall sustain `>= 60 fps` (`<= 16.7 ms` per frame) without layout thrashing. |

## Diagrams

### System context

The operator customizes dashboard card composition and 12-column layout directly within Tutti HQ.

![C4 system context for authoring the dashboard grid](diagrams/c4-context.png)

### Containers

`DashboardGridView` composes `@tutti/ui` card shells, overflow menus, and the Signal FAB menu, persisting card mutations and grid layouts to `TuttiHq.Api` and SQLite.

![C4 container view for authoring the dashboard grid](diagrams/c4-container.png)

### Components

`GridPointerController` drives `60 fps` live column snapping in the browser and commits the final layout to `DashboardsController`, which delegates to `DashboardGridService` and `DashboardCard`.

![C4 component view for authoring the dashboard grid](diagrams/c4-component.png)

### Class structure

`DashboardGridService` manages `DashboardCard` instances parameterized by `CardTemplateType`, while `DashboardGridView` coordinates `GridPointerController` and `@tutti/ui` shells.

![Class diagram for authoring the dashboard grid](diagrams/class-structure.png)

### Behaviour — add card via FAB and drag-resize in Edit mode

The operator appends a template card from the Signal FAB menu (`L2-012`), drags the right-edge separator across column tracks (`L2-014`, `L2-035`), and commits the validated layout atomically to SQLite.

![Sequence diagram for authoring the dashboard grid](diagrams/sequence-author-grid.png)
