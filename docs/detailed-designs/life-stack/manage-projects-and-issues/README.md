# Manage Projects and Issues Viewer

## Overview

Open-source GitHub projects and their local Markdown issues are first-class citizens under **Life Stack** (`Life Stack > Projects > Issues > <Project>`).

## Backend Architecture

- **Entity & Persistence (`Domain/Entities.cs`, `Infrastructure/TuttiHqDbContext.cs`)**: `Project` stores `Id`, `Name`, `GitHubUrl`, `LocalPath`, `Category`, `Description`, and `Position` in SQLite.
- **Idempotent Catalog (`Infrastructure/ProjectsCatalog.cs`)**: Runs in `WorkspaceBootstrapService.StartingAsync` so existing live SQLite databases automatically receive the `Projects` table, the `projects` `LifeArea` row (inserted right after `wife-and-kids`), and the 8 canonical repositories (`tutti`, `tutti-bot`, `tutti-hq`, `tutti-mail`, `tutti-mission-control`, `tutti-protocol`, `christian-fitness`, `quinntyne-brown-studio`) without wiping existing workspace data. Supports `TUTTI_PROJECTS_ROOT` override for isolated testing.
- **Dual-Format Issue Reader (`Application/ProjectIssueReader.cs`)**: Reads `<LocalPath>/docs/issues/*.md` live from disk (ignoring `TEMPLATE.md`, `README.md`, and `implementation-plan.md`):
  - Single-line `·`-separated metadata headers (`# 001 — Title`)
  - Multi-line `**Key:** Value` headers (`# 191 Title`, e.g., `tutti-bot`)
  - Skips fenced code blocks when counting `- [x]` / `- [ ]` checkboxes
  - Resolves `dependsOn`, `blockedBy`, and summary totals across projects
  - Computes `hasViewer` (`tools/issues-viewer` directory exists or at least one numbered `docs/issues/*.md` file exists)
- **Path Containment Security (`ReadDocAsync`)**: `GET /api/projects/{id}/doc?path=...` rejects empty, rooted, external, non-`.md`, `..`-escaping, and symlink-escaping paths with HTTP `400`, enforcing strict containment inside `<LocalPath>/docs/`.
- **Endpoints (`Endpoints/ProjectsEndpoints.cs`)**:
  - `GET /api/projects`, `POST /api/projects`, `PATCH /api/projects/{id}`, `DELETE /api/projects/{id}`
  - `GET /api/projects/issues?project=&status=&type=&q=&skip=0&take=50`
  - `GET /api/projects/{id}/issues`
  - `GET /api/projects/{id}/doc?path=...`

## Frontend Architecture

- **4-Level Nav Rail (`@tutti/ui` `TuttiNavRailComponent`)**: Supports collapsible level-3 (`Issues`) with `collapsedByDefault: true`, auto-expanding ancestors when navigating into `/life-stack/projects/issues/:projectId`, highlighting ancestors with `data-ancestor="true"`, and keeping exactly one `aria-current="page"`. Stylesheet changes are synced byte-identically across `frontend/projects/tutti-ui/styles/components.css`, `docs/design-system/assets/components.css`, and `docs/mocks/assets/components.css`.
- **Projects Workspace (`ProjectsPage` at `/life-stack/projects`)**: Displays `TuttiStatHeroComponent`, category/search filters, live issue counts or `No issues viewer yet`, GitHub external links, `Issues` shortcut links, and inline CRUD behind a quiet `...` menu with `TuttiConfirmDialogComponent`.
- **Dual-Mode Issues Viewer (`IssuesViewerPage`)**:
  - `/life-stack/projects/issues` renders aggregate cross-project issues with project/status/type/search filters and pagination.
  - `/life-stack/projects/issues/:projectId` renders the single-project general issue viewer with `Overview (README.md)`, clickable dependency chips, and linked `docs/**/*.md` reading—or a graceful `No issues viewer yet` empty state with `Refresh` and `Open on GitHub`.
- **XSS-Safe Markdown Rendering (`markdown-renderer.ts`, `markdown-blocks.component.ts`)**: Parses Markdown into structured blocks rendered strictly via Angular template interpolation (zero `innerHTML`, `javascript:`/`data:` URLs neutralized).

## Verification

- Backend: `ProjectsAndIssuesApiTests`, `WorkspaceApiTests`, `WorkspaceApiAndObservabilityTests`, `LifeStackOverviewAndPrioritiesTests`
- Frontend unit: `shell-primitives.spec.ts`, `life-stack.page.spec.ts`, `projects.page.spec.ts`, `markdown-renderer.spec.ts`, `issues-viewer.page.spec.ts`
- E2E & WCAG 2.2 AA: `frontend/e2e/tutti-hq.spec.ts`, `frontend/e2e/audit-025.spec.ts`
