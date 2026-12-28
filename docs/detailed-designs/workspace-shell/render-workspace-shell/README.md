# Render workspace shell

## Overview

Tutti HQ is a personal AI operations and Life Stack command center for operator `Quinntyne Brown` (`QB`). A *workspace shell* is the persistent visual frame — top bar, primary navigation rail, recent conversations list, and toast notification host — that surrounds every workspace view.

This feature establishes the end-to-end vertical foundation of Tutti HQ: the Angular multi-project workspace separating the shared design system library (`projects/tutti-ui`, published internally as `@tutti/ui`, containing `44` extracted components and `315` DTCG tokens) from the application (`projects/tutti-hq-app`), direct operator entry with zero sign-in or authentication routes, dual Paper Light and Night Dark themes (`150/150` WCAG 2.2 AA contrast pairs), exact vector brand marks, canonical modal dialogs and `Undo`-capable toasts, responsive XS–XL adaptation, and the `.NET` ASP.NET Core Web API bootstrap, health probe (`/healthz`), structured observability, and canonical Magic Patterns database seeding.

- **shared components library (`@tutti/ui`)** — Angular library project holding the single implementation of all Tutti HQ brand vector assets, CSS design tokens, and reusable UI primitives
- **Paper Light / Night Dark theme** — dual workspace color token sets (`#F6F3EE` canvas / `#16151A` ink for Paper Light; `#0E0D12` canvas / `#F6F3EE` ink for Night Dark) paired with Signal (`#E8432A`), Forest (`#1E7A56`), and Amber (`#B97214`) accents
- **visual restraint** — design discipline from `AGENTS.md` prohibiting redundant meta labels, instructional banners, stepper-button clutter, and exposed secondary toolbars

## Description

The slice connects the Angular workspace and `.NET` backend so the operator enters directly at `/` into `Daily HQ` with zero authentication redirects.

### Frontend — `@tutti/ui` Shared Components Library (`projects/tutti-ui`)

- **`TuttiHqMarkComponent`, `TuttiHqWordmarkComponent`, `TuttiHqLockupComponent`, `TuttiHqStackedComponent`, `TuttiHqAppIconComponent`** — standalone SVG components rendering the exact chamber mark, lowercase `tutti hq` wordmark, horizontal lockup (`role="img"`, `aria-label="tutti hq"`), stacked lockup, and app icons legible down to `16x16px`. Application code imports these components from `@tutti/ui` and never duplicates SVG markup.
- **`TuttiThemeService`** — applies `data-theme="light"` or `data-theme="dark"` on `document.documentElement`, hydrates cached preference before first paint to prevent theme flash, and synchronizes changes with `SettingsApiClient`.
- **`TuttiTopBarComponent`** — sticky `56px` translucent header (`z-20`) displaying the mobile drawer trigger (`<992px`), `TuttiHqLockupComponent` home action, theme toggle button, and `TuttiAvatarComponent` showing `"QB"` with accessible label `"Quinntyne Brown"`.
- **`TuttiNavRailComponent`, `TuttiNavTreeNodeComponent`, and `TuttiRecentsListComponent`** — `256px` persistent rail on `>=992px` and off-canvas slide-over drawer (`w-64`, `z-30`) on `<992px`. Lists the 7 sections in fixed order (`Dashboard`, `Life Stack`, `Chat`, `Documents`, `Videos`, `Settings`, `Agents`), expands `Life Stack` and nested `Wife and Kids` (`Vanessa Brown`, `Olivia Brown`, `Makayla Brown`) by default, highlights exactly one active route via `aria-current="page"`, and renders the collapsible `Recents` list with monospace timestamps.
- **`TuttiToastHostComponent` and `TuttiToastService`** — renders stacked bottom-center notifications using `role="status"` for `info`, `success`, and `warning`, and `role="alert"` for `danger`. Reversible deletions and bulk-clear actions attach an inline `Undo` button styled with `--color-toast-action` / `--color-toast-action-hover`. Routine confirmation toasts auto-dismiss after `3200 ms` without stealing keyboard focus and reset the timer when a newer confirmation arrives.
- **`TuttiDialogComponent` and `TuttiStateFrameComponent`** — shared modal overlay primitives (`ConfirmDeleteDialog`, `NewAgentDialog`, `AddFolderDialog`, `BillDialog`, `LendDialog`, `PaymentDialog`) enforcing focus trapping, `role="dialog"`, `aria-modal="true"`, and `Escape` dismissal, plus full-view `loading` (`aria-busy="true"`), `empty`, `error` (with `Retry`), `no-results`, and `invalid` frames (`L2-049`).
- **Extracted design system tokens (`docs/design-system/`)** — `65` documentation pages (`12` foundations, `44` components including `StatHero`, `DisclosureList`, `VideoCard`, and `ChatComposer`, `8` patterns, `index.html`) exporting `315` DTCG tokens in `tokens.json` with byte-identical `tokens.css` and `components.css` across `docs/design-system/`, `frontend/projects/tutti-ui/styles/`, and `docs/mocks/assets/` (`L2-047`).

### Frontend — `projects/tutti-hq-app`

- **`WorkspaceShellPage`** — root layout composing `<header>`, `<nav>`, `<main>`, a visible-on-focus skip-to-content link, `@tutti/ui` shell primitives, and `<router-outlet>`.
- **`AppRoutes`** — registers only the `7` primary routes (`/dashboard`, `/life-stack`, `/chat`, `/documents`, `/videos`, `/settings`, `/agents`) serving the `18` canonical Magic Patterns screens (`23` mock screens / `102` HTML mocks in `docs/mocks/`), with root `/` redirecting directly to `/dashboard` and zero `/login`, `/signin`, `/register`, or `/auth/*` routes or guards.
- **`WorkspaceApiClient` and `WorkspaceStore`** — fetches `/api/workspace` on startup, hydrates dashboards, Life Stack domains, family members, agents, recent conversations, and settings, and preserves optimistic-rollback snapshots across mutations.

### Backend — `.NET` ASP.NET Core Web API

- **`WorkspaceController`** — exposes `GET /api/workspace` returning the full workspace snapshot without requiring login cookies or bearer tokens, alongside `GET /healthz` returning HTTP `200 OK` within `<= 200 ms` with zero sensitive configuration.
- **`CorrelationIdMiddleware` and `GlobalExceptionMiddleware`** — attach a per-request correlation ID to structured JSON logs, enforce `Strict-Transport-Security` (`max-age>=31536000; includeSubDomains`) and TLS 1.2+ in non-development deployments, and format all failures as sanitized RFC 7807 `ProblemDetails`.
- **`WorkspaceBootstrapService`** — loads persisted workspace aggregates from `TuttiHqDbContext` for operator `Quinntyne Brown`.
- **`MagicPatternsDataSeeder`** — idempotently seeds an empty SQLite database on startup with the canonical dataset: `3` dashboards (`Daily HQ` default, `Consulting Command`, `Photo Side Hustle`), `7` Life Stack domains, `3` `Wife and Kids` family members, `8` specialist agents, `4` recent conversations (`PR #418 dead-letter retry backoff`, `Chen family 65 selects & delivery`, `Q4 tax reserve calculation ($4,620)`, `Weeknight high-protein dinners`), `7` documents, `4` videos, and `4` trusted folders (note: existing `.NET` seed records currently include `5` conversations, `5` documents, and `3` folders pending v2 seed alignment).
- **`AuditLogService`** — writes append-only UTC ISO-8601 `AuditEvent` records with operator name `"Quinntyne Brown"`, action type, target resource ID, outcome, and correlation ID.

### Failure Handling and ATDD Verification

- When `GET /api/workspace` times out or returns HTTP `500`, `WorkspaceShellPage` displays `TuttiStateFrameComponent` in error mode with a `Retry` button and emits a `danger` toast (`role="alert"`) without crashing the shell.
- Acceptance tests tagged `// Traces to: L2-001` through `L2-007`, `L2-030`, `L2-034`, `L2-035`, `L2-037`, `L2-038`, `L2-039`, `L2-041`, `L2-042`, `L2-043`, `L2-046`, `L2-047`, and `L2-049` verify zero SVG duplication outside `projects/tutti-ui`, `150/150` WCAG 2.2 AA contrast pairs, zero horizontal overflow at `390px` / `768px` / `1280px`, FCP `<= 1000 ms`, LCP `<= 2000 ms`, p95 view switch `<= 100 ms`, seeded database bootstrap, `/healthz`, mock and design-system validation, dialog focus traps, and absence of auth endpoints.

## Requirements

The feature realizes the following level-2 (L2) requirements. Each L2 requirement refines a level-1 (L1) requirement, cited by identifier.

| L2 ID | Refines (L1) | Requirement |
|---|---|---|
| `L2-001` | `L1-001` | The system shall render `TuttiHqMark`, `TuttiHqWordmark`, `TuttiHqLockup`, `TuttiHqStacked`, and `TuttiHqAppIcon` from `@tutti/ui` (`44` extracted components, `315` DTCG tokens) using exact vector geometry, legible down to `16x16px` across light and dark surfaces. |
| `L2-002` | `L1-001` | The system shall support Paper Light and Night Dark tokens (including `--color-loan-fg`, `--color-bg-media-track`, `--color-toast-action`, `--color-toast-action-hover`) across `315` DTCG tokens and `150/150` WCAG 2.2 AA contrast pairs with `Plus Jakarta Sans` and `JetBrains Mono`, persisting theme preference across reloads without flash. |
| `L2-003` | `L1-001` | Every workspace view shall enforce visual restraint with zero redundant meta labels, zero instructional mode banners, direct manipulation handles, and quiet `...` overflow menus. |
| `L2-004` | `L1-002` | The top bar shall remain sticky (`56px`, `z-20`) with a `<992px` mobile menu trigger, `TuttiHqLockup` home button, Light/Dark theme toggle, and operator initials avatar (`QB` for `Quinntyne Brown`). |
| `L2-005` | `L1-002` | The left navigation rail (`256px` desktop) shall present the 7 top-level sections in exact order with default-expanded `Life Stack` and `Wife and Kids` trees and exactly one active highlighted destination. |
| `L2-006` | `L1-002` | The left navigation rail shall display a collapsible `Recents` section seeded with `4` recent threads showing truncated titles and monospace timestamps that open the selected conversation in `Chat`. |
| `L2-007` | `L1-002` | The system shall render stacked bottom-center toasts with `role="status"` (`info`, `success`, `warning`), inline `Undo` actions (`--color-toast-action`) for reversible removals, and `role="alert"` (`danger`), auto-dismissing routine confirmations after `3200 ms` without stealing focus. |
| `L2-030` | `L1-013` | All views shall adapt across XS (`<576px`), SM (`>=576px`), MD (`>=768px`), LG (`>=992px`), and XL (`>=1200px`) breakpoints with zero unintentional horizontal overflow. |
| `L2-034` | `L1-014` | The backend and frontend shall enforce TLS 1.2+ with HSTS in non-local deployments, omit server secrets from client bundles and browser storage, and return sanitized RFC 7807 `ProblemDetails` on errors. |
| `L2-035` | `L1-015` | The application shall achieve FCP `<= 1.0 s`, LCP `<= 2.0 s`, and p95 client-side primary view navigation `<= 100 ms`. |
| `L2-037` | `L1-016` | All operator mutations shall persist durably via the `.NET` API, every primary view shall implement `loading`, `empty`, and `error` states with `Retry`, and failed mutations shall roll back optimistic UI state with a `danger` toast. |
| `L2-038` | `L1-016` | Every view, menu, and notification shall meet WCAG 2.2 AA contrast (`>= 4.5:1` text, `>= 3:1` UI), semantic landmarks, skip-to-content link, full keyboard navigability, ARIA roles, and zero nested interactive controls. |
| `L2-039` | `L1-016` | The `.NET` backend shall emit structured JSON logs with correlation IDs, record append-only audit events for critical workspace actions, and serve `/healthz` within `<= 200 ms` without leaking configuration. |
| `L2-041` | `L1-017` | The `.NET` ASP.NET Core Web API shall act as the persistent system of record seeded with the canonical Magic Patterns dataset and execute valid MVP requests without login cookies or bearer tokens. |
| `L2-042` | `L1-017` | The frontend shall be an Angular multi-project workspace with a dedicated shared components library project implementing all design system primitives and brand SVGs once, reused by the application project without duplication. |
| `L2-043` | `L1-017` | The MVP shall implement strictly the `18` canonical Magic Patterns screens and direct operator entry for `Quinntyne Brown` (`QB`) with zero sign-in, login, registration, or authentication routes, endpoints, or guards. |
| `L2-046` | `L1-017` | The static HTML mock suite under `docs/mocks/` shall cover all `18` canonical Magic Patterns screens across `23` mock screens and `102` HTML mock files in Paper Light and Night Dark using shared design system tokens with zero `check_mocks.py` errors or warnings. |
| `L2-047` | `L1-017` | The design system under `docs/design-system/` shall document `65` pages (`12` foundations, `44` components, `8` patterns), export `315` DTCG tokens, pass `150/150` WCAG 2.2 AA contrast pairs, and keep `tokens.css` and `components.css` byte-identical with `frontend/projects/tutti-ui/styles/` and `docs/mocks/assets/`. |
| `L2-049` | `L1-002` | The workspace shall standardize modal overlay dialogs (`ConfirmDeleteDialog`, `NewAgentDialog`, `AddFolderDialog`, `BillDialog`, `LendDialog`, `PaymentDialog`), full-view states (`loading`, `empty`, `error`, `no-results`, `invalid`), and stacked `Undo`-capable toasts as shared `@tutti/ui` patterns with focus trapping and `Escape` dismissal. |

## Diagrams

### System context

The operator opens Tutti HQ directly in a web browser without an external identity provider or external LLM dependency.

![C4 system context for rendering the workspace shell](diagrams/c4-context.png)

### Containers

The Angular application imports design system primitives from `@tutti/ui` and communicates over JSON/HTTPS with the `.NET` ASP.NET Core Web API backed by a local SQLite database.

![C4 container view for rendering the workspace shell](diagrams/c4-container.png)

### Components

Inside the frontend and backend containers, `WorkspaceShellPage` composes `@tutti/ui` shell primitives and calls `WorkspaceController`, which loads seeded state through `WorkspaceBootstrapService` and records structured telemetry.

![C4 component view for rendering the workspace shell](diagrams/c4-component.png)

### Class structure

`WorkspaceShellPage` composes `@tutti/ui` services and components, while `WorkspaceController` delegates to `WorkspaceBootstrapService`, `MagicPatternsDataSeeder`, and `AuditLogService` against `TuttiHqDbContext`.

![Class diagram for rendering the workspace shell](diagrams/class-structure.png)

### Behaviour — bootstrap workspace shell and switch theme

On initial navigation to `/`, `TuttiThemeService` hydrates theme tokens before first paint, `WorkspaceShellPage` fetches `/api/workspace` directly without auth redirects, and errors degrade cleanly to `TuttiStateFrameComponent` with retry.

![Sequence diagram for bootstrapping the workspace shell and toggling theme](diagrams/sequence-bootstrap-shell.png)
