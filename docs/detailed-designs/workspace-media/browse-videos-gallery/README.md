# Browse videos gallery

## Overview

The *Videos* gallery presents workspace video assets — narrated walkthroughs, studio reels, meeting highlight clips, and weekly digest briefings — seeded with the four canonical Magic Patterns videos (including `"Tutti HQ — Agent Queue Cutover Walkthrough"` at `04:18`).

This feature provides the vertical slice for displaying domain filter tabs (`All`, `Consulting`, `Photography`, `Briefings`) and the responsive video gallery (`1` column on XS `<576px`, `2` columns on SM+ `>=576px`), rendering each card's 16:9 dark preview stage with a centered circular Signal play button (`aria-label="Play <title>"`), top-left format pill (`1080p · Captioned`, `4K · Graded`, `Clip`, `Narrated deck`), bottom-right monospace duration badge, title, summary, domain badge, and monospace creation date, inline playback state (Pause button, `4px` Signal progress bar on `--color-bg-media-track`, elapsed/total timestamps), and expandable clickable chapter timelines.

## Description

The slice connects `VideosGalleryPage` and `@tutti/ui` `TuttiVideoCardComponent`, filter chip, badge, and state-frame primitives to `VideosController` and `VideosQueryService` in `TuttiHq.Api`.

### Frontend — `@tutti/ui` and `projects/tutti-hq-app`

- **`TuttiVideoCardComponent`, `TuttiFilterChipComponent`, `TuttiStatusBadgeComponent`, `TuttiStateFrameComponent`, and `TuttiToastService`** (`@tutti/ui`) — render 16:9 media stages with format pills, inline playback progress bars (`--color-bg-media-track`), expandable clickable chapter markers, domain filter tabs, accessible loading (`aria-busy="true"`), uncluttered empty state, error state with `Retry`, and playback confirmation toasts.
- **`VideosGalleryPage`** (`projects/tutti-hq-app`) — filters videos live by domain (`All`, `Consulting`, `Photography`, `Briefings`) and lays out cards in a 2-column grid (`>=576px`) collapsing to 1 column (`<576px`) with zero horizontal overflow (`L2-030`). Activating the circular Signal play button calls `POST /api/videos/{id}/play` via `MediaApiClient`, switches the card into inline playing mode (Pause button, `4px` Signal progress bar, elapsed/total timestamps), and displays toast `"Playing \"<title>\" (<duration>)"` (`L2-028`).
- **`MediaApiClient`** (`projects/tutti-hq-app`) — invokes `GET /api/videos` and `POST /api/videos/{id}/play`; chapter seek telemetry (`POST /api/videos/{id}/chapters/{chapterId}/seek`) is documented as **Planned v2** in `api-contract.md`.

### Backend — `.NET` ASP.NET Core Web API

- **`VideosController`** (`TuttiHq.Api`) — exposes `GET /api/videos` and `POST /api/videos/{id}/play`.
- **`VideosQueryService`** (`TuttiHq.Application`) — retrieves ordered `WorkspaceVideo` records from `TuttiHqDbContext` and records playback initiation timestamps on `InitiatePlaybackAsync`.
- **`WorkspaceVideo`** (`TuttiHq.Domain`) — entity holding `Id`, `Title`, `Summary`, `StatusLabel`, `DurationLabel`, `Domain`, `CreatedDateLabel`, `CreatedAtUtc`, and `LastPlayedAtUtc`.

### Failure Handling and ATDD Verification

- When `GET /api/videos` fails with HTTP `500` or times out, `VideosGalleryPage` renders `TuttiStateFrameComponent` in error mode with a working `Retry` button (`L2-037`).
- When zero videos exist in the workspace, `VideosGalleryPage` renders `TuttiStateFrameComponent` in empty mode with zero broken card skeletons (`L2-028`, `L2-037`).
- Acceptance tests tagged `// Traces to: L2-028`, `L2-030`, and `L2-037` verify the 4 seeded 16:9 cards without overlap, playback toast `"Playing \"Tutti HQ — Agent Queue Cutover Walkthrough\" (04:18)"`, empty state rendering, 1-column XS (`390px`) to 2-column SM+ layout adaptation, and error/retry recovery.

## Requirements

The feature realizes the following level-2 (L2) requirements. Each L2 requirement refines a level-1 (L1) requirement, cited by identifier.

| L2 ID | Refines (L1) | Requirement |
|---|---|---|
| `L2-028` | `L1-011` | `Videos` shall render domain filter tabs and a responsive 2-column (`1`-column `<576px`) gallery of 16:9 video cards with format pills, inline playback progress bar, Pause control, expandable clickable chapter timelines, empty state without broken skeletons, and playback toast `"Playing \"<title>\" (<duration>)"`. |
| `L2-030` | `L1-013` | `Videos` shall stack to `1` column on XS (`<576px`) and expand to `2` columns on SM+ (`>=576px`) with zero horizontal overflow or aspect-ratio distortion. |
| `L2-037` | `L1-016` | `Videos` shall hydrate persisted catalog data from the `.NET` API and provide accessible `loading`, `empty`, and `error` states with `Retry`. |

## Diagrams

### System context

The operator browses workspace video recordings and initiates playback inside Tutti HQ.

![C4 system context for browsing the videos gallery](diagrams/c4-context.png)

### Containers

`VideosGalleryPage` uses `@tutti/ui` badges, state frames, and toasts while calling `TuttiHq.Api` backed by SQLite.

![C4 container view for browsing the videos gallery](diagrams/c4-container.png)

### Components

`VideosController` delegates catalog loading and playback initiation to `VideosQueryService` against `TuttiHqDbContext`.

![C4 component view for browsing the videos gallery](diagrams/c4-component.png)

### Class structure

`VideosQueryService` queries and updates `WorkspaceVideo` entities via `VideosController`.

![Class diagram for browsing the videos gallery](diagrams/class-structure.png)

### Behaviour — list videos gallery and initiate playback

`VideosGalleryPage` loads persisted videos (`L2-028`, `L2-037`), handles empty or error states cleanly, and records playback initiation with a toast confirmation.

![Sequence diagram for browsing videos and initiating playback](diagrams/sequence-browse-videos.png)
