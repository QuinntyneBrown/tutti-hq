# Manage Life Stack domains

## Overview

A *Life Stack domain* is one of seven personal life areas managed in Tutti HQ: `Wife and Kids` (`Family`, `Clara`), `Photography` (`Side hustle`, `Luma`), `Software Consulting` (`Career`, `Atlas`), `Health` (`Vitality`, `Nora`), `Nutrition` (`Fuel`, `Nora`), `Shopping` (`Logistics`, `Clara`), and `Finance and Saving` (`Wealth`, `Penn`).

This feature provides the vertical slice for the `Life Stack` seven-domain overview grid and each domain's dedicated detail workspace. The overview displays domain icons, category badges, taglines, primary highlights, assigned specialists, and live open priority counts across responsive 1-column (XS), 2-column (SM/MD), and 3-column (XL) grids. Each domain detail view renders a `Life Stack` breadcrumb, `Chat with <Agent>` primary CTA, 3-card summary strip, an interactive `Active priorities` checklist (inline add and toggle completion), and clickable `Ask <Agent>` prompt starters.

## Description

The slice connects the Life Stack Angular pages and `@tutti/ui` controls to `LifeStackController` and `LifeStackService` in `TuttiHq.Api`.

### Frontend — `projects/tutti-hq-app` and `@tutti/ui`

- **`LifeStackOverviewPage`** — renders all 7 domains in fixed order inside a responsive grid (`1` col XS `<576px`, `2` cols SM/MD `>=576px`, `3` cols XL `>=1200px`). Each card computes its live `<N> open` count from incomplete priorities in `WorkspaceStore` and opens the domain detail route (`/life-stack/:domainSlug`) on click or keyboard activation (`Enter` / `Space`).
- **`LifeStackDomainPage`** — renders the clickable `Life Stack` breadcrumb, domain icon (`shrink-0` on mobile), `<h1>` title, tagline, `Chat with <Agent>` CTA, 3-card summary strip (primary highlight, next milestone, dedicated specialist agent), and a responsive `1.5fr / 1fr` desktop (`>=992px`) split placing `Active priorities` beside `Ask <Agent>` quick prompts.
- **`TuttiInlineFormComponent`, `TuttiStatusBadgeComponent`, and `TuttiStateFrameComponent`** (`@tutti/ui`) — provide the inline add-priority input (`placeholder="Add an item to <Domain>…"`), category badges, and accessible loading/empty/error states with `Retry`.
- **`LifeStackApiClient`** — invokes `GET /api/life-stack/domains`, `POST /api/life-stack/domains/{slug}/priorities`, and `PATCH /api/life-stack/domains/{slug}/priorities/{itemId}`.

### Backend — `.NET` ASP.NET Core Web API

- **`LifeStackController`** (`TuttiHq.Api`) — exposes domain read and priority mutation routes under `/api/life-stack/domains`.
- **`LifeStackService`** (`TuttiHq.Application`) — validates priority title (`1..500` trimmed characters, zero forbidden control characters), prepends new incomplete `PriorityItem` entities, toggles completion timestamps, and commits through `TuttiHqDbContext`.
- **`LifeDomain` and `PriorityItem`** (`TuttiHq.Domain`) — domain entities storing domain slug, category, tagline, highlight label and value, next milestone, paired `SpecialistAgent` ID, quick prompt starters, and ordered `PriorityItem` rows with optional monospace due date and completion flag.

### Failure Handling and ATDD Verification

- Submitting an empty, whitespace-only, or `> 500`-character priority title blocks submission with an inline validation error client-side and HTTP `400 Bad Request` RFC 7807 `ProblemDetails` server-side (`L2-019`, `L2-032`).
- Priority titles containing HTML/script strings render strictly as escaped literal text in Angular templates (`L2-032`).
- If toggling a priority fails on the server, `WorkspaceStore` reverts the checkbox, strikethrough styling, and open count to the previous snapshot and displays a `danger` toast (`role="alert"`) (`L2-037`).
- Acceptance tests tagged `// Traces to: L2-018`, `L2-019`, `L2-030`, `L2-032`, and `L2-037` verify the 7-domain ordering, live open counter synchronization, inline add and toggle persistence, `Ask <Agent>` simulated chat launch, XSS escaping, responsive column transitions, and rollback on failure.

## Requirements

The feature realizes the following level-2 (L2) requirements. Each L2 requirement refines a level-1 (L1) requirement, cited by identifier.

| L2 ID | Refines (L1) | Requirement |
|---|---|---|
| `L2-018` | `L1-006` | The `Life Stack` overview shall display all 7 domains in exact order with icon, category badge, title, tagline, highlight, assigned specialist agent, and live count of incomplete priority items, supporting keyboard activation. |
| `L2-019` | `L1-006` | Selecting a domain shall open its workspace with `Life Stack` breadcrumb, `Chat with <Agent>` CTA, 3-card summary strip, inline add and toggleable `Active priorities` checklist, and clickable `Ask <Agent>` prompt starters. |
| `L2-030` | `L1-013` | `Life Stack` views shall adapt across XS (`1` col), SM/MD (`2` cols), LG (`1.5fr / 1fr` detail split), and XL (`3` cols overview) with zero horizontal overflow. |
| `L2-032` | `L1-014` | Priority items shall enforce `1..500` trimmed character bounds client-side and server-side and render strictly as escaped text to prevent XSS. |
| `L2-037` | `L1-016` | Priority additions and toggles shall persist durably via the `.NET` API, expose `loading`/`empty`/`error` states with `Retry`, and roll back optimistic UI updates with a `danger` toast on error. |

## Diagrams

### System context

The operator tracks priorities across all seven Life Stack domains and launches specialist prompts within Tutti HQ.

![C4 system context for managing Life Stack domains](diagrams/c4-context.png)

### Containers

The Life Stack Angular pages compose `@tutti/ui` controls and persist priority changes through `TuttiHq.Api` to SQLite.

![C4 container view for managing Life Stack domains](diagrams/c4-container.png)

### Components

`LifeStackDomainPage` updates `WorkspaceStore` and calls `LifeStackController`, which delegates validation and persistence to `LifeStackService`, `LifeDomain`, and `PriorityItem`.

![C4 component view for managing Life Stack domains](diagrams/c4-component.png)

### Class structure

`LifeDomain` owns ordered `PriorityItem` entries and references its paired specialist agent, managed by `LifeStackService`.

![Class diagram for managing Life Stack domains](diagrams/class-structure.png)

### Behaviour — add and toggle a domain priority item

The operator prepends a new priority item (`L2-019`, `L2-032`) and toggles completion with optimistic update and rollback on server error (`L2-018`, `L2-037`).

![Sequence diagram for managing Life Stack domain priorities](diagrams/sequence-life-stack-priorities.png)
