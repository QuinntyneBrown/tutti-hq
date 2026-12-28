# Tutti HQ — MVP Implementation Plan

Ordered implementation slices (epic containers excluded). Implement top to bottom; each slice lists its dependencies. Every slice must update [journeys.md](../journeys.md) on completion.

| Order | Issue | Journey | Effort | Depends on |
| --- | --- | --- | --- | --- |
| 1 | [docs/issues/002-scaffold-dotnet-and-angular-workspaces.md](002-scaffold-dotnet-and-angular-workspaces.md) — Scaffold .NET solution and Angular workspace with @tutti/ui library | J01 | 1.5 d | None |
| 2 | [docs/issues/003-workspace-api-seed-and-observability.md](003-workspace-api-seed-and-observability.md) — Workspace API, Magic Patterns seed, ProblemDetails and audit log | J01 | 2.5 d | #002 |
| 3 | [docs/issues/004-tutti-ui-tokens-brand-and-theme.md](004-tutti-ui-tokens-brand-and-theme.md) — @tutti/ui tokens, brand vector components and theme service | J01 | 2 d | #002 |
| 4 | [docs/issues/005-workspace-shell-nav-recents-and-toasts.md](005-workspace-shell-nav-recents-and-toasts.md) — Workspace shell: top bar, navigation rail, Recents, toasts and state frame | J01 | 3 d | #003, #004 |
| 5 | [docs/issues/007-simulated-agent-chat-and-recents.md](007-simulated-agent-chat-and-recents.md) — Simulated agent chat with Recents sync | J02 | 3 d | #005 |
| 6 | [docs/issues/009-named-dashboards-management.md](009-named-dashboards-management.md) — Named dashboards: switch, create, rename, delete, set default | J07 | 2 d | #005 |
| 7 | [docs/issues/010-dashboard-live-edit-grid-fab-and-card-menu.md](010-dashboard-live-edit-grid-fab-and-card-menu.md) — Live/Edit 12-column grid, FAB card templates and card overflow menu | J08 | 2.5 d | #009 |
| 8 | [docs/issues/011-dashboard-drag-reorder-and-resize.md](011-dashboard-drag-reorder-and-resize.md) — Direct drag-to-reorder and drag-to-resize cards | J08 | 1.5 d | #010 |
| 9 | [docs/issues/012-ask-tutti-bot-meetings-and-approvals-cards.md](012-ask-tutti-bot-meetings-and-approvals-cards.md) — Ask Tutti Bot, Meetings and Approvals cards | J03 | 2 d | #007, #010 |
| 10 | [docs/issues/013-scheduled-work-card.md](013-scheduled-work-card.md) — Scheduled work card: run, pause and resume | J03 | 1 d | #010 |
| 11 | [docs/issues/014-pulse-agents-telemetry-and-note-cards.md](014-pulse-agents-telemetry-and-note-cards.md) — Life Stack pulse, Agents, Telemetry and Note cards | J09 | 1 d | #010 |
| 12 | [docs/issues/016-life-stack-overview-and-domain-priorities.md](016-life-stack-overview-and-domain-priorities.md) — Life Stack overview, domain detail and interactive priorities | J04 | 2.5 d | #007 |
| 13 | [docs/issues/017-wife-and-kids-family-member-workspaces.md](017-wife-and-kids-family-member-workspaces.md) — Wife and Kids nested family member workspaces | J05 | 2 d | #016 |
| 14 | [docs/issues/018-chat-file-attachments.md](018-chat-file-attachments.md) — Chat file attachments via picker and drag-and-drop | J06 | 2 d | #007 |
| 15 | [docs/issues/019-chat-working-folder-and-trusted-folder-guard.md](019-chat-working-folder-and-trusted-folder-guard.md) — Chat working folder picker and trusted folder guard | J06 | 2 d | #018 |
| 16 | [docs/issues/021-specialist-agents-directory-and-creation.md](021-specialist-agents-directory-and-creation.md) — Specialist agents directory, filters and custom agent creation | J10 | 2 d | #007 |
| 17 | [docs/issues/022-workspace-settings-appearance-and-trusted-folders.md](022-workspace-settings-appearance-and-trusted-folders.md) — Settings: appearance and trusted filesystem folders | J11 | 1.5 d | #019 |
| 18 | [docs/issues/023-documents-library-and-search.md](023-documents-library-and-search.md) — Documents library with live search | J12 | 1 d | #005 |
| 19 | [docs/issues/024-videos-gallery-and-playback.md](024-videos-gallery-and-playback.md) — Videos gallery and playback | J13 | 1 d | #005 |
| 20 | [docs/issues/025-responsive-accessibility-and-performance-audit.md](025-responsive-accessibility-and-performance-audit.md) — Responsive, accessibility and performance acceptance audit | n/a | 1.5 d | #011, #012, #013, #014, #017, #019, #021, #022, #023, #024 |

## Ordered paths

1. docs/issues/002-scaffold-dotnet-and-angular-workspaces.md
2. docs/issues/003-workspace-api-seed-and-observability.md
3. docs/issues/004-tutti-ui-tokens-brand-and-theme.md
4. docs/issues/005-workspace-shell-nav-recents-and-toasts.md
5. docs/issues/007-simulated-agent-chat-and-recents.md
6. docs/issues/009-named-dashboards-management.md
7. docs/issues/010-dashboard-live-edit-grid-fab-and-card-menu.md
8. docs/issues/011-dashboard-drag-reorder-and-resize.md
9. docs/issues/012-ask-tutti-bot-meetings-and-approvals-cards.md
10. docs/issues/013-scheduled-work-card.md
11. docs/issues/014-pulse-agents-telemetry-and-note-cards.md
12. docs/issues/016-life-stack-overview-and-domain-priorities.md
13. docs/issues/017-wife-and-kids-family-member-workspaces.md
14. docs/issues/018-chat-file-attachments.md
15. docs/issues/019-chat-working-folder-and-trusted-folder-guard.md
16. docs/issues/021-specialist-agents-directory-and-creation.md
17. docs/issues/022-workspace-settings-appearance-and-trusted-folders.md
18. docs/issues/023-documents-library-and-search.md
19. docs/issues/024-videos-gallery-and-playback.md
20. docs/issues/025-responsive-accessibility-and-performance-audit.md

## Coverage

- Journeys covered by slices: J01, J02, J03, J04, J05, J06, J07, J08, J09, J10, J11, J12, J13 (13/13).
- Total slice effort: 37.5 developer-days.
- Dependency graph verified acyclic (each slice depends only on lower-numbered slices).
