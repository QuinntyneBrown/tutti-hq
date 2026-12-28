# Manage family member workspaces

## Overview

Beneath the `Wife and Kids` Life Stack domain, Tutti HQ models three individual *family member workspaces* as first-class nested entities:

- **Vanessa Brown** — wife (`Wife`, initials `VB`, tint `#B84A39`)
- **Olivia Brown** — 10-year-old daughter (`Daughter · 10 years old`, short indicator `10`, initials `OB`, tint `#3D5A6C`)
- **Makayla Brown** — 6-year-old daughter (`Daughter · 6 years old`, short indicator `6`, initials `MB`, tint `#1E7A56`)

This feature delivers direct navigation to all three family members from three entry points — the indented left navigation rail tree, sibling quick-jump chips on the `Wife and Kids` overview card with zero nested interactive controls, and a 3-column member switcher atop the `Wife and Kids` domain view above the paginated `Shared Family Week` disclosure tracker (`All`, `Lessons`, `Together`, `+ Add`). It also delivers Vanessa Brown's Due to Q (DueQ) running-balance ledger, recurring auto-debit lesson schedules, and Oggio Family Outings (`L2-044`, `L2-045`), plus Olivia Brown's and Makayla Brown's compact weekly-rhythm heroes, sizes, and filterable paginated `All`/`Lessons`/`School`/`Gear` trackers (`1–5 of 6`). Zero dedicated agent or in-page chat controls appear anywhere inside family member workspaces.

- **DueQ ledger** — running-balance shared expense ledger for 50/50 bills, 100% direct loans, and Vanessa payments persisted in SQLite (`DueQLedgerEntry`)
- **Oggio family outings** — curated Toronto family activity picks, 6-day forecast with quiet lesson nights, and searchable catalog with persisted `Save`/`Saved` bookmarks (`SavedOuting`)

## Description

The slice extends the Life Stack frontend and `.NET` backend to treat family member profiles as first-class routable children of `Wife and Kids` (`/life-stack/wife-and-kids/:memberSlug`).

### Frontend — `@tutti/ui` and `projects/tutti-hq-app`

- **`TuttiNavTreeNodeComponent`, `TuttiFilterChipComponent`, `TuttiMemberAvatarComponent`, `TuttiPaginationComponent`, and `TuttiOggioMarkComponent`** (`@tutti/ui`) — render the default-expanded `Wife and Kids` rail tree, non-nested sibling quick-jump chips (`Vanessa`, `Olivia 10`, `Makayla 6`), tinted member avatars, 5-row pagination controls, and Oggio match score indicators.
- **`LifeStackOverviewPage`** (`projects/tutti-hq-app`) — renders the `Wife and Kids` card as a non-interactive container (`<article>`) holding a primary overlay link (`/life-stack/wife-and-kids`) and sibling quick-jump links (`Vanessa`, `Olivia 10`, `Makayla 6`) with zero nested interactive controls (`L2-020`, `L2-038`).
- **`WifeAndKidsMembersRow` and `SharedFamilyWeek`** (`projects/tutti-hq-app`) — renders the 3-column member switcher (`1` col XS, `3` cols SM+) atop `Wife and Kids`, displaying **Vanessa Brown**'s live DueQ balance (`$528.00` initially) alongside **Olivia Brown** and **Makayla Brown**, followed by the paginated `Shared Family Week` tracker (`All`, `Lessons`, `Together`, `+ Add`).
- **`FamilyMemberPage`** (`projects/tutti-hq-app`) — renders the two-step clickable breadcrumb (`Life Stack > Wife and Kids`), tinted avatar, `<h1>` full name, and role/age subtitle:
  - **Vanessa Brown** (`/life-stack/wife-and-kids/vanessa-brown`) — renders strictly `DueQLedgerComponent` (`$528.00` hero, `+ 50/50 bill` / `Lend` / `Payment` drawers, filter pills, 5-per-page paginated timeline, progressive-disclosure split bars, and `Auto-debits` rules with 3+1 free promo toggles) and `OggioOutingsComponent` (`Today`, `7 days`, and `Search` tabs with `Free only`, persisted `Save`/`Saved`, and external `Listing` links).
  - **Olivia Brown** (`10`) and **Makayla Brown** (`6`) — render compact weekly-rhythm heroes (`Tue Swim · Thu Volleyball` and `Tue Swim · Wed Gym · Sat Dance`, plus Grade and clothing/shoe/skate sizes) and filterable paginated `All`/`Lessons`/`School`/`Gear` disclosure trackers (`1–5 of 6`) with zero dedicated agent or chat UI.

### Backend — `.NET` ASP.NET Core Web API

- **`VanessaEndpoints` and `VanessaCatalog`** (`TuttiHq.Api`) — exposes `GET /api/vanessa` (also embedded in `GET /api/workspace` as `vanessa`), `POST /api/vanessa/ledger/bills`, `POST /api/vanessa/ledger/loans`, `POST /api/vanessa/ledger/payments`, `PATCH /api/vanessa/ledger/{id}/settled`, `DELETE /api/vanessa/ledger/{id}`, `POST /api/vanessa/rules/{id}/log-debit`, `POST /api/vanessa/rules/{id}/toggle-free-month`, and `PUT /api/vanessa/outings/{id}/saved`.
- **`LifeStackEndpoints`** (`TuttiHq.Api`) — exposes `POST /api/family-members/{id}/tasks` and `PATCH /api/family-members/{id}/tasks/{taskId}` for Olivia and Makayla tracked items; `POST /api/family-members/shared-week` is documented as **Planned v2** in `api-contract.md`.
- **SQLite Persistence (`TuttiHqDbContext`)** — persists `FamilyMember`, `WorkspaceTask`, `DueQLedgerEntry`, `DueQRecurringRule`, and `SavedOuting` tables with idempotent `CREATE TABLE IF NOT EXISTS` initialization and canonical Magic Patterns seeding.

### Failure Handling and ATDD Verification

- Navigating to an unknown family member slug returns HTTP `404 Not Found` (`ProblemDetails`) and renders `TuttiStateFrameComponent` in recovery mode with a direct link back to `Wife and Kids`.
- Attempting to mark a `payment` entry settled returns HTTP `400 Bad Request`; unknown ledger entry, rule, or outing IDs return HTTP `404 Not Found`.
- Acceptance tests tagged `// Traces to: L2-020`, `L2-021`, `L2-038`, `L2-044`, and `L2-045` verify all three navigation entry points, zero nested interactive controls, DueQ running-balance arithmetic and 3+1 promo toggling, Oggio `Today`/`7 days`/`Search` filtering and persisted bookmarks, Olivia and Makayla workspace persistence, and zero dedicated agent or chat UI.

## Requirements

The feature realizes the following level-2 (L2) requirements. Each L2 requirement refines a level-1 (L1) requirement, cited by identifier.

| L2 ID | Refines (L1) | Requirement |
|---|---|---|
| `L2-020` | `L1-007` | `Wife and Kids` shall expose `Vanessa Brown` (`Wife`, `VB`, `#B84A39`), `Olivia Brown` (`Daughter · 10 years old`, `10`, `OB`, `#3D5A6C`), and `Makayla Brown` (`Daughter · 6 years old`, `6`, `MB`, `#1E7A56`) via the nested left rail tree, non-nested overview quick-jump chips, and a 3-column member switcher (showing Vanessa's live balance) above the paginated `Shared Family Week` tracker (`All`, `Lessons`, `Together`, `+ Add`). |
| `L2-021` | `L1-007` | Selecting `Vanessa Brown` shall render strictly the header, DueQ ledger (`L2-044`), and Oggio outings (`L2-045`); selecting `Olivia Brown` or `Makayla Brown` shall render the two-step breadcrumb, compact weekly-rhythm hero with grade and sizes, and filterable paginated `All`/`Lessons`/`School`/`Gear` tracker (`1–5 of 6`) with zero dedicated agent or chat UI. |
| `L2-038` | `L1-016` | Family navigation links, overview quick-jump chips, and member workspaces shall satisfy WCAG 2.2 AA keyboard access, accessible labels, contrast ratios, and zero nested interactive elements. |
| `L2-044` | `L1-007` | `Vanessa Brown` shall render the SQLite-backed Due to Q (DueQ) running-balance ledger (`$528.00` seeded across `13` entries and `4` recurring lesson rules) with 50/50 bill, 100% loan, and payment drawers, filter pills, 5-row pagination, split bars, settled/delete controls, and 3+1 free promo rule toggles. |
| `L2-045` | `L1-007` | `Vanessa Brown` shall render the Oggio Family Outings card with `Today`, `7 days` (including quiet lesson nights), and `Search` (`Free only` filter) tabs, expandable venue/fit details, external `Listing` links, and persisted `Save`/`Saved` bookmarks. |

## Diagrams

### System context

The operator manages family scheduling, Vanessa Brown's DueQ ledger and Oggio outings, and Olivia's and Makayla's weekly trackers inside Tutti HQ.

![C4 system context for managing family member workspaces](diagrams/c4-context.png)

### Containers

`FamilyMemberPage`, `DueQLedgerComponent`, and `OggioOutingsComponent` reuse `@tutti/ui` avatars, chips, pagination, and Oggio marks while persisting state through `TuttiHq.Api` to SQLite.

![C4 container view for managing family member workspaces](diagrams/c4-container.png)

### Components

Three frontend entry points route to `FamilyMemberPage`, which mounts `DueQLedgerComponent` and `OggioOutingsComponent` for Vanessa Brown and weekly-rhythm trackers for Olivia Brown and Makayla Brown against `VanessaEndpoints` and `LifeStackEndpoints`.

![C4 component view for managing family member workspaces](diagrams/c4-component.png)

### Class structure

`LifeArea` (`wife-and-kids`) pairs with three `FamilyMember` records, `WorkspaceTask` rows for Olivia and Makayla, and `DueQLedgerEntry`, `DueQRecurringRule`, and `SavedOuting` entities managed by `VanessaEndpoints` and `VanessaCatalog`.

![Class diagram for managing family member workspaces](diagrams/class-structure.png)

### Behaviour — navigate to family member and update tracked item

The operator jumps from the non-nested `Wife and Kids` overview chip into `Olivia Brown`'s workspace (`L2-020`, `L2-038`), adds a tracked item (`L2-021`), and returns to `Wife and Kids` where the updated count reflects immediately.

![Sequence diagram for managing family member workspaces](diagrams/sequence-family-member.png)

### Behaviour — Vanessa Brown DueQ ledger and Oggio outings

The operator records a 50/50 bill, toggles a 3+1 promo rule, and saves an Oggio outing bookmark on `Vanessa Brown` (`L2-044`, `L2-045`); `VanessaEndpoints` writes audit events and commits to SQLite while recomputing the live balance shown on `Wife and Kids`.

![Sequence diagram for Vanessa Brown DueQ ledger and Oggio outings](diagrams/sequence-vanessa-dueq-oggio.png)
