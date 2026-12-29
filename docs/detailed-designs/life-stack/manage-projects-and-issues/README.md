# Manage Projects and Issues Viewer

## Overview

Open-source GitHub **Projects** (`/projects`) and **Issues** (`/issues`) are first-class **top-level siblings** alongside **Life Stack** (`/life-stack`, 7 canonical life domains) in the primary navigation rail (`Dashboard`, `Life Stack`, `Projects`, `Issues`, `Chat`, `Documents`, `Videos`, `Settings`, `Agents`). Both `Projects` and `Issues` expose matching collapsible child links for each project (`/projects/:projectId` and `/issues/:projectId`).

## Backend Architecture

- **Entity & Persistence (`Domain/Entities.cs`, `Infrastructure/TuttiHqDbContext.cs`)**: `Project` stores `Id`, `Name`, `GitHubUrl`, `LocalPath`, `Category`, `Description`, and `Position` in SQLite.
- **Idempotent Catalog (`Infrastructure/ProjectsCatalog.cs`)**: Runs in `WorkspaceBootstrapService.StartingAsync` so existing live SQLite databases automatically receive the `Projects` table, seed the 8 canonical repositories (`tutti`, `tutti-bot`, `tutti-hq`, `tutti-mail`, `tutti-mission-control`, `tutti-protocol`, `christian-fitness`, `quinntyne-brown-studio`), and idempotently remove any legacy `"projects"` row from `LifeAreas` (re-packing positions `0..6`) without wiping data.
- **Dual-Format Issue Reader (`Application/ProjectIssueReader.cs`)**: Reads `<LocalPath>/docs/issues/*.md` live from disk (ignoring `TEMPLATE.md`, `README.md`, and `implementation-plan.md`), supporting single-line `·`-separated headers and multi-line `**Key:** Value` headers (`tutti-bot`), checklist counts, dependency resolution, `hasViewer` detection, and strict path-contained `GET /api/projects/{id}/doc?path=...`.
- **Cache Control (`Program.cs`)**: SPA fallback `index.html` returns `Cache-Control: no-cache, no-store, must-revalidate` so deploys always reload cleanly without stale browser caches.

## Frontend Architecture

- **Navigation (`core/nav.ts`, `@tutti/ui` `TuttiNavRailComponent`)**: 9 top-level sections where `Projects` and `Issues` each have `collapsedByDefault: true` and matching project children. `Issues` project children display open-issue counts (or `—` when `!hasViewer`) via trailing `.hq-rail__submeta`.
- **Routes (`app.routes.ts`)**: Top-level `/projects`, `/projects/:projectId`, `/issues`, and `/issues/:projectId`, plus clean redirects from legacy `/life-stack/projects*` URLs.
- **Projects Directory (`ProjectsPage` at `/projects`) & Detail (`ProjectDetailPage` at `/projects/:projectId`)**: Full CRUD, GitHub external links, repository metadata, inline edit drawer, `TuttiConfirmDialogComponent` delete confirmation, and rendered `README.md` overview (or `No issues viewer yet` notice).
- **Dual-Mode Issues Viewer (`IssuesViewerPage`)**: `/issues` renders aggregate cross-project issues with filters, search, and pagination; `/issues/:projectId` renders the single-project general issue viewer with dependency jumps and linked `docs/**/*.md` reading—or a graceful empty state when `!hasViewer`.
- **XSS-Safe Markdown Rendering (`markdown-renderer.ts`, `markdown-blocks.component.ts`)**: Parses Markdown into structured blocks rendered strictly via Angular template interpolation (zero `innerHTML`).
