# Manage family member workspaces

## Overview

Beneath the `Wife and Kids` Life Stack domain, Tutti HQ models three individual *family member workspaces* as first-class nested entities paired with specialist agent `Clara`:

- **Vanessa Brown** — wife (`Wife`, initials `VB`, tint `#B84A39`)
- **Olivia Brown** — 10-year-old daughter (`Daughter · 10 years old`, short indicator `10`, initials `OB`, tint `#3D5A6C`)
- **Makayla Brown** — 6-year-old daughter (`Daughter · 6 years old`, short indicator `6`, initials `MB`, tint `#1E7A56`)

This feature delivers direct navigation to all three family members from three distinct entry points — the indented left navigation rail tree, quick-jump chips on the `Wife and Kids` overview card without nested interactive HTML controls, and a 3-column member card row atop the `Wife and Kids` domain view — together with each member's dedicated workspace and interactive priorities checklist (no dedicated agent or in-page chat UI).

## Description

The slice extends the Life Stack frontend and `.NET` backend to treat family member profiles as first-class routable children of `Wife and Kids` (`/life-stack/wife-and-kids/:memberSlug`).

### Frontend — `@tutti/ui` and `projects/tutti-hq-app`

- **`TuttiNavTreeNodeComponent`** (`@tutti/ui`) — renders `Wife and Kids` with an independent expand/collapse chevron (expanded by default) and indented single-line child links for `Vanessa Brown` (`Wife`), `Olivia Brown` (`10`), and `Makayla Brown` (`6`).
- **`LifeStackOverviewPage`** (`projects/tutti-hq-app`) — renders the `Wife and Kids` card as a non-interactive container element (`<article>`) holding a primary heading link (`<a routerLink="/life-stack/wife-and-kids">`) and sibling quick-jump links (`Vanessa`, `Olivia 10`, `Makayla 6`) using `TuttiFilterChipComponent`. Separating the primary link and chips as sibling interactive elements guarantees zero nested interactive controls (`<button>` inside `<button>` or `role="button"`) in accordance with WCAG 2.2 AA (`L2-020`, `L2-038`).
- **`WifeAndKidsMembersRow`** (`projects/tutti-hq-app`) — renders the 3-column row (`1` col XS, `3` cols SM+) of member cards at the top of `LifeStackDomainPage` when `domainSlug === 'wife-and-kids'`, displaying each member's tinted `TuttiAvatarComponent`, full name, role/age subtitle, primary highlight, and live open task count.
- **`FamilyMemberPage`** (`projects/tutti-hq-app`) — renders the two-step clickable breadcrumb (`Life Stack > Wife and Kids`), tinted avatar, `<h1>` full name, role/age subtitle, 2-card summary strip (member highlight and next milestone), and a full-width member-specific `Active priorities` checklist with inline add form (`placeholder="Add an item for <FirstName>…"`), with no `Chat with Clara`, `Dedicated agent`, or `Ask Clara` UI.

### Backend — `.NET` ASP.NET Core Web API

- **`LifeStackController`** (`TuttiHq.Api`) — exposes `GET /api/life-stack/family/{memberSlug}`, `POST /api/life-stack/family/{memberSlug}/priorities`, and `PATCH /api/life-stack/family/{memberSlug}/priorities/{itemId}`.
- **`FamilyMemberService`** (`TuttiHq.Application`) — loads the `FamilyMember` aggregate (`vanessa-brown`, `olivia-brown`, `makayla-brown`), validates priority input (`1..500` trimmed characters), persists priority mutations via `TuttiHqDbContext`, and returns updated member open counts.
- **`FamilyMember`** (`TuttiHq.Domain`) — entity holding `Slug`, `FullName`, `FirstName`, `RoleLabel`, `ShortIndicator`, `Initials`, `TintHex`, `HighlightLabel`, `HighlightValue`, `NextMilestone`, `AgentId` (`"clara"`), `PromptStarters`, and owned `PriorityItem` entries.

### Failure Handling and ATDD Verification

- Navigating to an unknown family member slug returns HTTP `404 Not Found` (`ProblemDetails`) and renders `TuttiStateFrameComponent` in error/empty recovery mode with a direct link back to `Wife and Kids`.
- Acceptance tests tagged `// Traces to: L2-020`, `L2-021`, and `L2-038` verify all three navigation entry points, DOM audit confirming zero nested interactive elements on the `Wife and Kids` overview card, two-step breadcrumb navigation, member priority persistence across reload, live count updates on the parent member card, and `Clara` simulated chat launch.

## Requirements

The feature realizes the following level-2 (L2) requirements. Each L2 requirement refines a level-1 (L1) requirement, cited by identifier.

| L2 ID | Refines (L1) | Requirement |
|---|---|---|
| `L2-020` | `L1-007` | `Wife and Kids` shall expose `Vanessa Brown` (`Wife`, `VB`, `#B84A39`), `Olivia Brown` (`Daughter · 10 years old`, `10`, `OB`, `#3D5A6C`), and `Makayla Brown` (`Daughter · 6 years old`, `6`, `MB`, `#1E7A56`) via the nested left rail tree, non-nested overview quick-jump chips, and a 3-column member card row in `Wife and Kids`. |
| `L2-021` | `L1-007` | Selecting any family member shall open a workspace with `Life Stack > Wife and Kids` breadcrumb, tinted avatar, full name, role/age subtitle, 2-card summary strip (highlight and next milestone), and full-width inline-add `Active priorities` checklist, with no dedicated agent or chat UI. |
| `L2-038` | `L1-016` | Family navigation links, overview quick-jump chips, and member workspaces shall satisfy WCAG 2.2 AA keyboard access, accessible labels, contrast ratios, and zero nested interactive elements. |

## Diagrams

### System context

The operator manages individual priorities and `Clara` prompts for `Vanessa Brown`, `Olivia Brown`, and `Makayla Brown` inside Tutti HQ.

![C4 system context for managing family member workspaces](diagrams/c4-context.png)

### Containers

`FamilyMemberPage` and `WifeAndKidsMembersRow` reuse `@tutti/ui` avatars, chips, tree nodes, and forms while persisting member priorities through `TuttiHq.Api` to SQLite.

![C4 container view for managing family member workspaces](diagrams/c4-container.png)

### Components

Three frontend entry points route to `FamilyMemberPage`, which calls `LifeStackController` and `FamilyMemberService` to read and mutate `FamilyMember` aggregates.

![C4 component view for managing family member workspaces](diagrams/c4-component.png)

### Class structure

`LifeDomain` (`wife-and-kids`) aggregates three `FamilyMember` profiles, each owning its `PriorityItem` checklist and referencing `Clara`.

![Class diagram for managing family member workspaces](diagrams/class-structure.png)

### Behaviour — navigate to family member and update member priority

The operator jumps from the non-nested `Wife and Kids` overview chip into `Vanessa Brown`'s workspace (`L2-020`, `L2-038`), adds a priority item (`L2-021`), and navigates back to `Wife and Kids` where the updated open count reflects immediately.

![Sequence diagram for managing family member workspaces](diagrams/sequence-family-member.png)
