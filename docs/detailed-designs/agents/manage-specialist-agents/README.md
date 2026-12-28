# Manage specialist agents

## Overview

A *specialist agent* is a named persona inside Tutti HQ that owns one or more operational or Life Stack domains. The seeded roster contains eight specialists: `Tutti Bot`, `Atlas`, `Luma`, `Clara`, `Nora`, `Penn`, `Vera`, and `Milo`.

This feature covers the vertical slice for the `Agents` directory — rendering the 5-row paginated hairline roster (`1–5 of 8`) with status dots, `Chat` launch triggers, click-to-expand capability pills and bios, live domain filter pills (`All`, `All of HQ`, `Software Consulting`, `Photography`, `Wife and Kids · Shopping`, `Health · Nutrition`, `Finance and Saving`), no-results filter reset, custom specialist creation via the `NewAgentDialog` modal (with duplicate-name validation and automatic two-letter initials derivation), and confirmed custom-agent deletion via `ConfirmDeleteDialog`.

## Description

The slice connects `AgentsDirectoryPage`, `NewAgentDialog`, `ConfirmDeleteDialog`, and `@tutti/ui` disclosure, pagination, filter chip, badge, and avatar primitives to `AgentsController` and `AgentRosterService` in `TuttiHq.Api`.

### Frontend — `@tutti/ui` and `projects/tutti-hq-app`

- **`TuttiFilterChipComponent`, `TuttiDisclosureListComponent`, `TuttiPaginationComponent`, `TuttiStatusBadgeComponent`, `TuttiAvatarComponent`, `TuttiDialogComponent`, and `TuttiStateFrameComponent`** (`@tutti/ui`) — render Signal-highlighted domain filter pills, the 5-row paginated hairline roster (`1–5 of 8`), status dots (`Active` in Forest, `In meeting` in Signal, `Ready` in subtle neutral), agent tinted avatars (or `TuttiHqMarkComponent` for `Tutti Bot`), modal dialogs, and loading/empty/error frames.
- **`AgentsDirectoryPage`** (`projects/tutti-hq-app`) — filters up to `100+` specialist agents within `<= 150 ms` (p95) (`L2-036`), toggles click-to-expand capability pills and bios per row, renders a no-results state with a one-click reset button back to `"All"`, exposes `Delete` backed by `ConfirmDeleteDialog` for custom specialists, and navigates to `/chat` pre-selecting the chosen specialist when `Chat` is clicked (`L2-025`).
- **`NewAgentDialog`** (`projects/tutti-hq-app`) — opens as an accessible modal dialog from the `New agent` header button (`role="dialog"`, `aria-modal="true"`, focus trap, `Escape` dismissal), collects `name` (`1..40` trimmed characters, case-insensitively unique), `specialty` (`1..60` trimmed characters), and `domain` selection, displays per-field validation errors, and posts via `AgentsApiClient`.
- **`AgentsApiClient`** (`projects/tutti-hq-app`) — invokes `GET /api/agents?domain=&page=&pageSize=` and `POST /api/agents`; custom agent removal (`DELETE /api/agents/{id}`) is documented as **Planned v2** in `api-contract.md`.

### Backend — `.NET` ASP.NET Core Web API

- **`AgentsController`** (`TuttiHq.Api`) — exposes directory query (with pagination when `> 50` agents exist) and custom agent creation endpoints.
- **`AgentRosterService`** (`TuttiHq.Application`) — validates `name` (`1..40`), `specialty` (`1..60`), and `domain`, rejects control characters, derives two-letter uppercase initials (first letters of the first two words, or the first two letters for a single-word name, e.g. `"Theo"` → `"TH"`), assigns `AgentStatus.Ready` and a deterministic palette tint, and persists the new `SpecialistAgent` in `TuttiHqDbContext`.
- **`SpecialistAgent`** (`TuttiHq.Domain`) — entity holding `Id`, `Name`, `Initials`, `Specialty`, `Domain`, `Bio`, `Capabilities`, `TintHex`, `Status`, and `IsCustom`.

### Failure Handling and ATDD Verification

- Blank, whitespace-only, duplicate (case-insensitive), or oversized `name`/`specialty` fields fail client validation and return HTTP `400 Bad Request` (`ProblemDetails`) with field-level errors while keeping `NewAgentDialog` open (`L2-026`, `L2-032`).
- Acceptance tests tagged `// Traces to: L2-025`, `L2-026`, `L2-032`, and `L2-036` verify the `1–5 of 8` hairline roster, expandable capability pills, live `"Photography"` pill filtering, no-results reset to `"All"`, direct `Chat` launch for `Clara`, `NewAgentDialog` creation of `"Theo"` (`"TH"`, `"Ready"`) with duplicate-name rejection, `ConfirmDeleteDialog` removal of custom agents, and `100`-agent filter latency `<= 150 ms`.

## Requirements

The feature realizes the following level-2 (L2) requirements. Each L2 requirement refines a level-1 (L1) requirement, cited by identifier.

| L2 ID | Refines (L1) | Requirement |
|---|---|---|
| `L2-025` | `L1-009` | `Agents` shall render all `8` seeded specialists and custom agents in a 5-row paginated hairline roster (`1–5 of 8`) with status dots, `Chat` launch buttons, click-to-expand capability pills and bios, live domain filter pills, and a no-results reset to `"All"`. |
| `L2-026` | `L1-009` | `New agent` shall open `NewAgentDialog` (`name` `1..40` unique, `specialty` `1..60`, `domain`), derive two-letter uppercase initials, persist the agent in `Ready` status via the `.NET` API, sync it to `Agents` and `Chat`, and support custom-agent removal via `ConfirmDeleteDialog`. |
| `L2-032` | `L1-014` | Custom agent fields shall be validated client-side and server-side for length and forbidden characters and rendered as escaped text to prevent XSS. |
| `L2-036` | `L1-015` | `Agents` domain filtering shall complete within `<= 150 ms` (p95) at `100` agents and paginate or virtualize lists exceeding `50` items. |

## Diagrams

### System context

The operator browses, filters, launches chats with, and adds custom specialist agents in Tutti HQ.

![C4 system context for managing specialist agents](diagrams/c4-context.png)

### Containers

`AgentsDirectoryPage` composes `@tutti/ui` filter chips, avatars, and badges, calling `TuttiHq.Api` to query and persist specialist agents in SQLite.

![C4 container view for managing specialist agents](diagrams/c4-container.png)

### Components

`AgentsController` delegates filtering and custom agent creation to `AgentRosterService`, which constructs `SpecialistAgent` with derived initials and persists it to `TuttiHqDbContext`.

![C4 component view for managing specialist agents](diagrams/c4-component.png)

### Class structure

`AgentRosterService` manages `SpecialistAgent` entities typed by `AgentStatus`, exposing `DeriveInitials(name)` as a domain factory invariant.

![Class diagram for managing specialist agents](diagrams/class-structure.png)

### Behaviour — filter roster and create custom specialist agent

The operator filters the directory by domain (`L2-025`) and creates a custom specialist (`L2-026`, `L2-032`), immediately updating both the `Agents` grid and the `Chat` agent selector.

![Sequence diagram for managing specialist agents](diagrams/sequence-manage-agents.png)
