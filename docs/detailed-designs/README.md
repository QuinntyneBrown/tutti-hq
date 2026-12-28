# Tutti HQ — Detailed Software Designs

## Architecture Overview

Tutti HQ is a personal AI operations and Life Stack command center for operator `Quinntyne Brown` (`QB`). The system pairs a `.NET` ASP.NET Core Web API backend (`TuttiHq.Api`, `TuttiHq.Application`, `TuttiHq.Domain`, `TuttiHq.Infrastructure`) with an Angular multi-project workspace (`projects/tutti-ui` and `projects/tutti-hq-app`).

The design adheres to three architectural constraints defined in `docs/project-brief.md` and `docs/specs/L1.md` / `docs/specs/L2.md`:

1. **Dedicated Angular shared components library (`@tutti/ui`)** — `projects/tutti-ui` implements all `44` extracted Tutti HQ design system components once (`docs/design-system/`, `65` pages, `315` DTCG tokens, `150/150` WCAG 2.2 AA contrast pairs): the five brand vector components (`TuttiHqMarkComponent`, `TuttiHqWordmarkComponent`, `TuttiHqLockupComponent`, `TuttiHqStackedComponent`, `TuttiHqAppIconComponent`), Paper Light and Night Dark CSS custom property tokens (including `--color-loan-fg`, `--color-bg-media-track`, `--color-toast-action`, and `--color-toast-action-hover`), top bar, collapsible navigation rail and mobile drawer, dashboard card shell, quiet `...` overflow menus, circular Signal FAB template menu, `StatHero`, `DisclosureList`, `VideoCard`, `ChatComposer`, status badges, filter chips, attachment chips, inline forms, popovers, modal dialogs (`ConfirmDeleteDialog`, `NewAgentDialog`, `AddFolderDialog`, `BillDialog`, `LendDialog`, `PaymentDialog`), loading/empty/error state frames, and `Undo`-capable workspace toasts. `projects/tutti-hq-app` imports these primitives exclusively from `@tutti/ui` and contains zero duplicated brand SVGs or design system components (`L2-001`, `L2-042`, `L2-047`).
2. **.NET backend with deterministic simulated agents** — `TuttiHq.Api` is the durable system of record backed by SQLite via Entity Framework Core (`TuttiHqDbContext`), seeded on first run with the canonical Magic Patterns dataset (`L2-041`). `SimulatedAgentEngine` produces deterministic, persona-consistent replies for all eight seeded specialists (`Tutti Bot`, `Atlas`, `Luma`, `Clara`, `Nora`, `Penn`, `Vera`, `Milo`) and any operator-created custom agent with zero external LLM calls (`L2-040`). `VanessaEndpoints` serves the SQLite-backed DueQ running-balance ledger, recurring auto-debit lesson rules, and Oggio family outing bookmarks (`L2-044`, `L2-045`). `TrustedFolderGuard` canonicalizes paths and enforces the `Trusted folders` allowlist (`L2-033`).
3. **Strict Magic Patterns MVP scope** — The application implements only the `18` canonical Magic Patterns screens (represented across `23` mock screens and `102` HTML mock files in `docs/mocks/`), overlay dialogs, and `Undo`-capable toast family defined in Magic Patterns file `o23nt8cjBzPcRRCSzVuSa8`. The operator enters directly at `/` as `Quinntyne Brown` (`QB`) with zero sign-in, login, registration, password-reset, or authentication endpoints or route guards (`L2-043`, `L2-046`, `L2-049`).

## Subsystems and Vertical MVP Slices

The detailed designs decompose Tutti HQ into 7 subsystems and 12 vertically sliced features ordered for incremental MVP delivery:

| Slice | Subsystem | Feature Design | Scope Summary |
|---|---|---|---|
| 1 | `workspace-shell` | [Render workspace shell](workspace-shell/render-workspace-shell/README.md) | `@tutti/ui` library foundation (`44` components, `315` DTCG tokens), brand assets, Paper Light / Night Dark theming, top bar, left rail, `4` seeded `Recents`, `Undo`-capable toasts, system dialogs, responsive XS–XL layout, WCAG 2.2 AA, `.NET` bootstrap, `/healthz` |
| 2 | `dashboards` | [Manage named dashboards](dashboards/manage-named-dashboards/README.md) | Named dashboard tab switcher, default Signal star, inline creation with 3 starter cards, rename, delete with minimum-one guard |
| 3 | `dashboards` | [Author dashboard grid](dashboards/author-dashboard-grid/README.md) | `Live` and `Edit` modes, 12-column grid with unnumbered guides, circular Signal FAB 8-template menu, `...` card menu, inline editing, direct drag-to-reorder and drag-to-resize (`3..12`) |
| 4 | `dashboards` | [Operate dashboard widgets](dashboards/operate-dashboard-widgets/README.md) | `Ask Tutti Bot`, `Meetings` (`Join`/`Brief`), `Needs your sign-off` (`Approve`/`Hold`), `Scheduled work` (`Run`/`Pause`/`Resume`), `Life Stack pulse`, `Agents`, `Telemetry`, `Note` |
| 5 | `life-stack` | [Manage Life Stack domains](life-stack/manage-life-stack-domains/README.md) | Metric-first 7-domain `.hq-domain-card-v2` overview with live KPIs, `6` bespoke domain workspaces (`Photography`, `Software Consulting`, `Health`, `Nutrition`, `Shopping`, `Finance and Saving`) using `StatHero` and `DisclosureList`, domain actions, zero agent/chat UI |
| 6 | `life-stack` | [Manage family member workspaces](life-stack/manage-family-member-workspaces/README.md) | `Wife and Kids` 3-member switcher and `Shared Family Week`, Vanessa Brown's DueQ running-balance ledger and Oggio Family Outings (`VanessaEndpoints`), Olivia Brown (`10`) and Makayla Brown (`6`) weekly rhythm heroes, sizes, and `All`/`Lessons`/`School`/`Gear` trackers |
| 7 | `agent-chat` | [Conduct simulated agent chat](agent-chat/conduct-simulated-agent-chat/README.md) | Centered `Chat` workspace, agent selector, empty state with `3` quick starters, progressive click-to-expand turn disclosure (`Copy`, `Retry`, timestamp/attachments), `New chat`, `4` seeded `Recents`, deterministic `.NET` `SimulatedAgentEngine` |
| 8 | `agent-chat` | [Attach files and local folder](agent-chat/attach-files-and-local-folder/README.md) | Multi-file picker and full-canvas drag-and-drop, file classification and upload hardening, `Add folder` popover, `.NET` `TrustedFolderGuard` allowlist and path-traversal enforcement |
| 9 | `agents` | [Manage specialist agents](agents/manage-specialist-agents/README.md) | Paginated 5-row hairline roster (`1–5 of 8`), status dots, click-to-expand capabilities, domain filter pills, direct `Chat` launch, `NewAgentDialog` modal with duplicate-name validation, `ConfirmDeleteDialog` for custom specialists |
| 10 | `workspace-media` | [Browse documents library](workspace-media/browse-documents-library/README.md) | Paginated `7`-document list (`1–5 of 7`), domain filter tabs, live search, expandable inline reader (`summary`, `keyFacts`, monospace path, `Copy`, `Discuss`, `Delete` with `ConfirmDeleteDialog` and `Undo`) |
| 11 | `workspace-media` | [Browse videos gallery](workspace-media/browse-videos-gallery/README.md) | Domain filter tabs, responsive 2-column 16:9 videos gallery, format pills, inline playback progress bar (`--color-bg-media-track`), expandable clickable chapter timelines |
| 12 | `settings` | [Configure workspace settings](settings/configure-workspace-settings/README.md) | Single-row `Appearance` radiogroup (`Paper Light` / `Night Dark`) and `Trusted folders` allowlist (`4` seeded folders, `Allow folder`, `Revoke`) with audit logging |

## Cross-Cutting Architectural Standards

### UI and Design Restraint (`AGENTS.md`)

Every view and `@tutti/ui` component enforces the rules in `AGENTS.md` and `L2-003`:

- Zero redundant meta labels (no `"12-col grid"`, card count banners, or column numbers `1..12`).
- Zero instructional helper copy narrating self-evident UI states or modes.
- Direct pointer manipulation (drag grip handle and right-edge resize handle) instead of arrow, `+`, or `-` stepper buttons.
- Quiet secondary actions tucked behind `...` overflow menus (`opacity: 0` at rest in Live mode, revealed on hover, focus, or menu open).
- Zero nested interactive controls (`<button>` inside `<button>` or `role="button"`).

### Failure Handling and State Resilience

- **RFC 7807 `ProblemDetails`:** `GlobalExceptionMiddleware` in `TuttiHq.Api` maps validation errors to HTTP `400 Bad Request` with field-level `errors`, allowlist/path-traversal denials to HTTP `403 Forbidden`, missing entities to HTTP `404 Not Found`, and unhandled failures to HTTP `500 Internal Server Error` containing a correlation ID and generic message with zero stack traces or internal paths (`L2-032`, `L2-033`, `L2-034`).
- **Explicit view states:** Every primary Angular page uses `TuttiStateFrameComponent` from `@tutti/ui` to present accessible `loading` (`aria-busy="true"`), `empty` (clear next action), and `error` (human-readable explanation plus functional `Retry` button) states (`L2-037`).
- **Optimistic mutation rollback:** `WorkspaceStore` snapshots state prior to optimistic mutations (task toggle, card reorder/resize, dashboard delete, approval decision). When the `.NET` API returns an error or times out, the store restores the last confirmed snapshot and dispatches a `danger` toast (`role="alert"`) via `TuttiToastService` (`L2-007`, `L2-037`).

### ATDD Test Strategy

Acceptance tests trace directly to `docs/specs/L2.md` using a top-of-file traceability header (`// Traces to: L2-XXX`) in both backend and frontend test suites:

- **Backend acceptance & integration tests (`tests/TuttiHq.Api.Tests`):** xUnit + `WebApplicationFactory<Program>` against isolated SQLite databases verifying HTTP contracts, seeded Magic Patterns data (`L2-041`), deterministic `SimulatedAgentEngine` replies with zero outbound HTTP (`L2-040`), input validation (`L2-032`), `TrustedFolderGuard` path-traversal/symlink `403` denials (`L2-033`), RFC 7807 `ProblemDetails` (`L2-034`), audit logging, and `/healthz` (`L2-039`).
- **Shared library unit & accessibility tests (`projects/tutti-ui`):** Angular TestBed + Vitest/Karma + `axe-core` verifying all five brand SVG components at `16px`–`64px` (`L2-001`), theme token switching (`L2-002`), keyboard navigation, focus rings, ARIA roles, and zero nested interactive controls (`L2-038`).
- **End-to-end acceptance tests (`tests/e2e`):** Playwright specs tagged with `// Traces to: L2-XXX` driving the live Angular app and `.NET` API across XS (`390px`), MD (`768px`), and XL (`1280px`) viewports (`L2-030`), asserting `document.documentElement.scrollWidth <= window.innerWidth`, drag-to-reorder and drag-to-resize persistence (`L2-014`), WCAG 2.2 AA contrast and keyboard traversal (`L2-038`), performance budgets (`L2-035`, `L2-036`), and zero `/login` or `/auth/*` routes (`L2-043`).

## Complete L1 / L2 Traceability Matrix

Every level-1 requirement (`L1-001`–`L1-017`) and every active level-2 requirement (`L2-001`–`L2-030`, `L2-032`–`L2-049`; `L2-031` removed per MVP scope) maps to one or more vertical feature designs:

| L2 ID | Refines (L1) | Detailed Design Feature(s) |
|---|---|---|
| `L2-001` | `L1-001` | [render-workspace-shell](workspace-shell/render-workspace-shell/README.md) |
| `L2-002` | `L1-001` | [render-workspace-shell](workspace-shell/render-workspace-shell/README.md), [configure-workspace-settings](settings/configure-workspace-settings/README.md) |
| `L2-003` | `L1-001` | [render-workspace-shell](workspace-shell/render-workspace-shell/README.md), [author-dashboard-grid](dashboards/author-dashboard-grid/README.md) |
| `L2-004` | `L1-002` | [render-workspace-shell](workspace-shell/render-workspace-shell/README.md) |
| `L2-005` | `L1-002` | [render-workspace-shell](workspace-shell/render-workspace-shell/README.md) |
| `L2-006` | `L1-002` | [render-workspace-shell](workspace-shell/render-workspace-shell/README.md), [conduct-simulated-agent-chat](agent-chat/conduct-simulated-agent-chat/README.md) |
| `L2-007` | `L1-002` | [render-workspace-shell](workspace-shell/render-workspace-shell/README.md) |
| `L2-008` | `L1-003` | [manage-named-dashboards](dashboards/manage-named-dashboards/README.md) |
| `L2-009` | `L1-003` | [manage-named-dashboards](dashboards/manage-named-dashboards/README.md) |
| `L2-010` | `L1-003` | [manage-named-dashboards](dashboards/manage-named-dashboards/README.md) |
| `L2-011` | `L1-004` | [author-dashboard-grid](dashboards/author-dashboard-grid/README.md) |
| `L2-012` | `L1-004` | [author-dashboard-grid](dashboards/author-dashboard-grid/README.md) |
| `L2-013` | `L1-004` | [author-dashboard-grid](dashboards/author-dashboard-grid/README.md) |
| `L2-014` | `L1-004` | [author-dashboard-grid](dashboards/author-dashboard-grid/README.md) |
| `L2-015` | `L1-005` | [operate-dashboard-widgets](dashboards/operate-dashboard-widgets/README.md) |
| `L2-016` | `L1-005` | [operate-dashboard-widgets](dashboards/operate-dashboard-widgets/README.md) |
| `L2-017` | `L1-005` | [operate-dashboard-widgets](dashboards/operate-dashboard-widgets/README.md) |
| `L2-018` | `L1-006` | [manage-life-stack-domains](life-stack/manage-life-stack-domains/README.md) |
| `L2-019` | `L1-006` | [manage-life-stack-domains](life-stack/manage-life-stack-domains/README.md) |
| `L2-020` | `L1-007` | [manage-family-member-workspaces](life-stack/manage-family-member-workspaces/README.md) |
| `L2-021` | `L1-007` | [manage-family-member-workspaces](life-stack/manage-family-member-workspaces/README.md) |
| `L2-022` | `L1-008` | [conduct-simulated-agent-chat](agent-chat/conduct-simulated-agent-chat/README.md) |
| `L2-023` | `L1-008` | [attach-files-and-local-folder](agent-chat/attach-files-and-local-folder/README.md) |
| `L2-024` | `L1-008` | [attach-files-and-local-folder](agent-chat/attach-files-and-local-folder/README.md) |
| `L2-025` | `L1-009` | [manage-specialist-agents](agents/manage-specialist-agents/README.md) |
| `L2-026` | `L1-009` | [manage-specialist-agents](agents/manage-specialist-agents/README.md) |
| `L2-027` | `L1-010` | [browse-documents-library](workspace-media/browse-documents-library/README.md) |
| `L2-028` | `L1-011` | [browse-videos-gallery](workspace-media/browse-videos-gallery/README.md) |
| `L2-029` | `L1-012` | [configure-workspace-settings](settings/configure-workspace-settings/README.md) |
| `L2-030` | `L1-013` | [render-workspace-shell](workspace-shell/render-workspace-shell/README.md), [manage-life-stack-domains](life-stack/manage-life-stack-domains/README.md), [browse-videos-gallery](workspace-media/browse-videos-gallery/README.md) |
| `L2-032` | `L1-014` | [manage-named-dashboards](dashboards/manage-named-dashboards/README.md), [manage-life-stack-domains](life-stack/manage-life-stack-domains/README.md), [attach-files-and-local-folder](agent-chat/attach-files-and-local-folder/README.md), [manage-specialist-agents](agents/manage-specialist-agents/README.md) |
| `L2-033` | `L1-014` | [attach-files-and-local-folder](agent-chat/attach-files-and-local-folder/README.md), [configure-workspace-settings](settings/configure-workspace-settings/README.md) |
| `L2-034` | `L1-014` | [render-workspace-shell](workspace-shell/render-workspace-shell/README.md), [configure-workspace-settings](settings/configure-workspace-settings/README.md) |
| `L2-035` | `L1-015` | [render-workspace-shell](workspace-shell/render-workspace-shell/README.md), [author-dashboard-grid](dashboards/author-dashboard-grid/README.md) |
| `L2-036` | `L1-015` | [conduct-simulated-agent-chat](agent-chat/conduct-simulated-agent-chat/README.md), [manage-specialist-agents](agents/manage-specialist-agents/README.md), [browse-documents-library](workspace-media/browse-documents-library/README.md) |
| `L2-037` | `L1-016` | [render-workspace-shell](workspace-shell/render-workspace-shell/README.md), [manage-named-dashboards](dashboards/manage-named-dashboards/README.md), [manage-life-stack-domains](life-stack/manage-life-stack-domains/README.md), [browse-documents-library](workspace-media/browse-documents-library/README.md), [browse-videos-gallery](workspace-media/browse-videos-gallery/README.md) |
| `L2-038` | `L1-016` | [render-workspace-shell](workspace-shell/render-workspace-shell/README.md), [manage-family-member-workspaces](life-stack/manage-family-member-workspaces/README.md) |
| `L2-039` | `L1-016` | [render-workspace-shell](workspace-shell/render-workspace-shell/README.md), [operate-dashboard-widgets](dashboards/operate-dashboard-widgets/README.md), [attach-files-and-local-folder](agent-chat/attach-files-and-local-folder/README.md), [configure-workspace-settings](settings/configure-workspace-settings/README.md) |
| `L2-040` | `L1-008` | [operate-dashboard-widgets](dashboards/operate-dashboard-widgets/README.md), [conduct-simulated-agent-chat](agent-chat/conduct-simulated-agent-chat/README.md) |
| `L2-041` | `L1-017` | [render-workspace-shell](workspace-shell/render-workspace-shell/README.md) |
| `L2-042` | `L1-017` | [render-workspace-shell](workspace-shell/render-workspace-shell/README.md) |
| `L2-043` | `L1-017` | [render-workspace-shell](workspace-shell/render-workspace-shell/README.md) |
| `L2-044` | `L1-007` | [manage-family-member-workspaces](life-stack/manage-family-member-workspaces/README.md) |
| `L2-045` | `L1-007` | [manage-family-member-workspaces](life-stack/manage-family-member-workspaces/README.md) |
| `L2-046` | `L1-017` | [render-workspace-shell](workspace-shell/render-workspace-shell/README.md) |
| `L2-047` | `L1-017` | [render-workspace-shell](workspace-shell/render-workspace-shell/README.md) |
| `L2-048` | `L1-006` | [manage-life-stack-domains](life-stack/manage-life-stack-domains/README.md) |
| `L2-049` | `L1-002` | [render-workspace-shell](workspace-shell/render-workspace-shell/README.md) |
