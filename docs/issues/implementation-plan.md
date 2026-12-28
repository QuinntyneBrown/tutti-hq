# Tutti HQ — MVP Implementation Plan

Ordered implementation slices (epic containers `#001`, `#006`, `#008`, `#015`, `#020` excluded). Sequenced in **user-value and topological dependency order** so the Angular workspace + `@tutti/ui` design system library (`#002`, `#004`, `#005`) and seeded `.NET` API (`#003`) land before any feature screen, followed by highest-value operator journeys (`J01 → J02 → J07/J08 grid base → J03 → J04 → J05 → J06 → J08 drag/resize → J09 → J10 → J11 → J12 → J13 → Acceptance Audit`). Every slice must update [journeys.md](../journeys.md) on start and completion.

| Order | Issue | Journey | Effort | Depends on |
| --- | --- | --- | --- | --- |
| 1 | [docs/issues/002-scaffold-dotnet-and-angular-workspaces.md](002-scaffold-dotnet-and-angular-workspaces.md) — Scaffold .NET solution and Angular workspace with @tutti/ui library | J01 | 1.5 d | None |
| 2 | [docs/issues/003-workspace-api-seed-and-observability.md](003-workspace-api-seed-and-observability.md) — Workspace API, Magic Patterns seed, ProblemDetails and audit log | J01 | 2.5 d | #002 |
| 3 | [docs/issues/004-tutti-ui-tokens-brand-and-theme.md](004-tutti-ui-tokens-brand-and-theme.md) — @tutti/ui tokens, brand vectors, theme service and core primitives | J01 | 3 d | #002 |
| 4 | [docs/issues/005-workspace-shell-nav-recents-and-toasts.md](005-workspace-shell-nav-recents-and-toasts.md) — Workspace shell: top bar, navigation rail, Recents, toasts and state frame | J01 | 3 d | #003, #004 |
| 5 | [docs/issues/007-simulated-agent-chat-and-recents.md](007-simulated-agent-chat-and-recents.md) — Simulated agent chat with Recents sync | J02 | 3 d | #005 |
| 6 | [docs/issues/009-named-dashboards-management.md](009-named-dashboards-management.md) — Named dashboards: switch, create, rename, delete, set default | J07 | 2 d | #005 |
| 7 | [docs/issues/010-dashboard-live-edit-grid-fab-and-card-menu.md](010-dashboard-live-edit-grid-fab-and-card-menu.md) — Live/Edit 12-column grid, FAB card templates and card overflow menu | J08 | 2.5 d | #009 |
| 8 | [docs/issues/012-ask-tutti-bot-meetings-and-approvals-cards.md](012-ask-tutti-bot-meetings-and-approvals-cards.md) — Ask Tutti Bot, Meetings and Approvals cards | J03 | 2 d | #007, #010 |
| 9 | [docs/issues/013-scheduled-work-card.md](013-scheduled-work-card.md) — Scheduled work card: run, pause and resume | J03 | 1 d | #010 |
| 10 | [docs/issues/016-life-stack-overview-and-domain-priorities.md](016-life-stack-overview-and-domain-priorities.md) — Life Stack overview, domain detail and interactive priorities | J04 | 2.5 d | #007 |
| 11 | [docs/issues/017-wife-and-kids-family-member-workspaces.md](017-wife-and-kids-family-member-workspaces.md) — Wife and Kids nested family member workspaces | J05 | 2 d | #016 |
| 12 | [docs/issues/018-chat-file-attachments.md](018-chat-file-attachments.md) — Chat file attachments via picker and drag-and-drop | J06 | 2 d | #007 |
| 13 | [docs/issues/019-chat-working-folder-and-trusted-folder-guard.md](019-chat-working-folder-and-trusted-folder-guard.md) — Chat working folder picker and trusted folder guard | J06 | 2 d | #018 |
| 14 | [docs/issues/011-dashboard-drag-reorder-and-resize.md](011-dashboard-drag-reorder-and-resize.md) — Direct drag-to-reorder and drag-to-resize cards | J08 | 1.5 d | #010 |
| 15 | [docs/issues/014-pulse-agents-telemetry-and-note-cards.md](014-pulse-agents-telemetry-and-note-cards.md) — Life Stack pulse, Agents, Telemetry and Note cards | J09 | 1 d | #010 |
| 16 | [docs/issues/021-specialist-agents-directory-and-creation.md](021-specialist-agents-directory-and-creation.md) — Specialist agents directory, filters and custom agent creation | J10 | 2 d | #007 |
| 17 | [docs/issues/022-workspace-settings-appearance-and-trusted-folders.md](022-workspace-settings-appearance-and-trusted-folders.md) — Settings: appearance and trusted filesystem folders | J11 | 1.5 d | #019 |
| 18 | [docs/issues/023-documents-library-and-search.md](023-documents-library-and-search.md) — Documents library with live search | J12 | 1 d | #005 |
| 19 | [docs/issues/024-videos-gallery-and-playback.md](024-videos-gallery-and-playback.md) — Videos gallery and playback | J13 | 1 d | #005 |
| 20 | [docs/issues/025-responsive-accessibility-and-performance-audit.md](025-responsive-accessibility-and-performance-audit.md) — Responsive, accessibility and performance acceptance audit | n/a | 1.5 d | #011, #012, #013, #014, #017, #019, #021, #022, #023, #024 |
| 21 | [docs/issues/026-remove-dedicated-agent-chat-from-life-stack.md](026-remove-dedicated-agent-chat-from-life-stack.md) — Remove dedicated agent and chat UI from Life Stack | J04–J05 | 1 d | #016, #017 |
| 22 | [docs/issues/027-vanessa-brown-dueq-ledger-and-family-outings.md](027-vanessa-brown-dueq-ledger-and-family-outings.md) — Implement Vanessa Brown DueQ Ledger and Family Outings | J05 | 2.5 d | #017, #026 |
| 23 | [docs/issues/028-rebuild-html-mocks-from-new-magic-patterns-designs.md](028-rebuild-html-mocks-from-new-magic-patterns-designs.md) — Rebuild HTML mocks from new Magic Patterns designs | J01 | 2 d | #027 |
| 24 | [docs/issues/029-extract-design-system-for-rebuilt-html-mocks.md](029-extract-design-system-for-rebuilt-html-mocks.md) — Extract design system for rebuilt HTML mocks | J01 | 1.5 d | #028 |
| 25 | [docs/issues/030-align-specs-and-detailed-designs.md](030-align-specs-and-detailed-designs.md) — Align requirements specs and detailed software design documents | J01 | 1 d | #029 |

## Ordered paths

1. docs/issues/002-scaffold-dotnet-and-angular-workspaces.md
2. docs/issues/003-workspace-api-seed-and-observability.md
3. docs/issues/004-tutti-ui-tokens-brand-and-theme.md
4. docs/issues/005-workspace-shell-nav-recents-and-toasts.md
5. docs/issues/007-simulated-agent-chat-and-recents.md
6. docs/issues/009-named-dashboards-management.md
7. docs/issues/010-dashboard-live-edit-grid-fab-and-card-menu.md
8. docs/issues/012-ask-tutti-bot-meetings-and-approvals-cards.md
9. docs/issues/013-scheduled-work-card.md
10. docs/issues/016-life-stack-overview-and-domain-priorities.md
11. docs/issues/017-wife-and-kids-family-member-workspaces.md
12. docs/issues/018-chat-file-attachments.md
13. docs/issues/019-chat-working-folder-and-trusted-folder-guard.md
14. docs/issues/011-dashboard-drag-reorder-and-resize.md
15. docs/issues/014-pulse-agents-telemetry-and-note-cards.md
16. docs/issues/021-specialist-agents-directory-and-creation.md
17. docs/issues/022-workspace-settings-appearance-and-trusted-folders.md
18. docs/issues/023-documents-library-and-search.md
19. docs/issues/024-videos-gallery-and-playback.md
20. docs/issues/025-responsive-accessibility-and-performance-audit.md
21. docs/issues/026-remove-dedicated-agent-chat-from-life-stack.md
22. docs/issues/027-vanessa-brown-dueq-ledger-and-family-outings.md
23. docs/issues/028-rebuild-html-mocks-from-new-magic-patterns-designs.md
24. docs/issues/029-extract-design-system-for-rebuilt-html-mocks.md
25. docs/issues/030-align-specs-and-detailed-designs.md

## Coverage

- **Journeys covered:** `J01`, `J02`, `J03`, `J04`, `J05`, `J06`, `J07`, `J08`, `J09`, `J10`, `J11`, `J12`, `J13` (`13/13`, 100%).
- **L2 requirements covered:** `48/48` active requirements in [docs/specs/L2.md](../specs/L2.md) (`L2-001`–`L2-030`, `L2-032`–`L2-049`; `L2-031` removed per strict Magic Patterns MVP scope).
- **Design system coverage:** `44/44` components, `12/12` foundations, and `8/8` patterns in [docs/design-system/](../design-system/index.html) owned by `@tutti/ui` and linked from UI slices.
- **Total slice effort:** `45.5` developer-days (`41.5` journey-attributed days in [journeys.md](../journeys.md) + `1.5` cross-cutting acceptance audit days in `#025` + `1.5` design-system extraction days in `#029` + `1` spec/design alignment day in `#030`).
- **Dependency graph:** Strictly acyclic; zero epic containers appear as blockers; every slice's prerequisites appear earlier in the ordered paths list.

## Queue status

- **Verified & queued:** `2026-12-28` — Batch 1 queued all `20/20` open implementation slices (`#002` through `#025` in the exact topological order above; epic containers `#001`, `#006`, `#008`, `#015`, `#020` excluded).
- **Remaining unqueued slices:** `0` (all planned MVP slices fit within the 20-task batch limit; no follow-up queue batch required).
- **Worker guardrails enforced across all 20 queued jobs:** `.NET` ASP.NET Core Web API backend (`backend/`), Angular multi-project workspace (`frontend/`) with `@tutti/ui` (`projects/tutti-ui`) as the single source of truth for all design system components, strict Magic Patterns MVP scope (zero sign-in/auth flows, deterministic simulated agent interactions), [AGENTS.md](../../AGENTS.md) UI restraint, ATDD starting from failing `L2-XXX` acceptance tests, and mandatory updates to [journeys.md](../journeys.md) plus slice/epic tracking on every change.
