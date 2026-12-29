# Tutti HQ Issues

All work in Tutti HQ is tracked as numbered Markdown epics and slices in `docs/issues/` rather than GitHub Issues. Copy [TEMPLATE.md](TEMPLATE.md) when opening a new issue.

## Browsing Issues Locally

Start the zero-dependency Issues Viewer from the repository root:

```sh
npm run issues
```

Then open **http://127.0.0.1:4321**. Override the port when needed:

```sh
# bash / zsh
PORT=5000 npm run issues

# PowerShell
$env:PORT=5000; npm run issues
```

You can also open `tools/issues-viewer/index.html` directly from disk and choose the repository folder (or its `docs/` folder) to browse in local folder mode.

## Conventions

- **File naming:** `NNN-short-slug.md`, zero-padded from `001` without gaps. Issue numbers are permanent identities and are never reused. `TEMPLATE.md` is ignored by the viewer; this `README.md` is shown as the overview page.
- **Title:** First `# ` heading formatted as `# NNN — Title`.
- **Metadata line:** First line containing `**Status:**`, with fields separated by `·`:

  ```markdown
  **Status:** Open · **Type:** Slice · **Journey:** J01 · **Effort:** 2 days · **Depends on:** #002
  ```

  - **Status:** `Open`, `In progress`, or `Completed` (`Done` and `Closed` also count as completed).
  - **Type:** `Slice` or `Epic`. Epics track child slices and are excluded from slice completion and effort metrics.
  - **Journey:** Journey code from [journeys.md](../journeys.md) (`J01`–`J13`) when applicable, or `n/a`.
  - **Effort:** Estimated effort in days (e.g. `1 day`, `2.5 days`).
  - **Depends on:** Optional prerequisite slice numbers (e.g. `#002, #004`) or `None`. Never depend on a parent Epic container.
- **Parent epic link:** Put `**Epic:** [001 — Workspace foundation and shell](001-epic-workspace-foundation-and-shell.md)` right beneath the metadata line rather than inside `## Dependencies`, so the viewer never treats an open parent epic as a blocking dependency.
- **Living journeys rule:** Every change and every issue MUST update [docs/journeys.md](../journeys.md) to reflect verified `Completion %` (based strictly on working, tested behavior) and updated `Estimate (days)`.
- **Dependencies:** List prerequisite slices in `**Depends on:**` and under a `## Dependencies` heading using `#NNN` references or relative Markdown links (for example, [002 — Scaffold .NET solution and Angular workspace with @tutti/ui library](002-scaffold-dotnet-and-angular-workspaces.md)). Unresolved dependencies surface in the viewer rail and render as clickable status links at the top of the issue detail pane.
- **Checklists:** Standard `- [ ]` and `- [x]` task items are counted per issue and aggregated across slices.
- **Linked documentation:** Relative links to `.md` files under `docs/` (such as [project-brief.md](../project-brief.md), [journeys.md](../journeys.md), [designs.md](../designs.md), [L1.md](../specs/L1.md), and [L2.md](../specs/L2.md)) open in place inside the viewer.

## Architecture & MVP Scope Guardrails

Every epic and slice enforces the non-negotiable project rules:

1. **Angular multi-project workspace + `@tutti/ui` shared library:** All 44 design system components from [docs/design-system/](../design-system/index.html) live once in `projects/tutti-ui` (`@tutti/ui`) and are imported everywhere in `projects/tutti-hq-app` — never duplicated in feature views. Slices `#002`, `#004`, and `#005` land the workspace scaffold, tokens, brand SVGs, and library primitives before any feature screen consumes them.
2. **`.NET` ASP.NET Core Web API backend:** Serves all persistent workspace state (SQLite via EF Core) and deterministic simulated specialist agent replies (`SimulatedAgentEngine`, zero external LLM calls).
3. **Strict Magic Patterns MVP scope:** Implements only what is designed in Magic Patterns ([o23nt8cjBzPcRRCSzVuSa8](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8)) — zero sign-in, login, registration, password reset, or authentication flows.
4. **UI restraint & living journeys:** Every UI issue links applicable design system tokens, `@tutti/ui` components, patterns, mocks, and [AGENTS.md](../../AGENTS.md) restraint rules, and requires updating [docs/journeys.md](../journeys.md) in its Definition of Done.

## Backlog

Implementation order (24 slices in user-value and dependency order, 5 epic containers excluded) is recorded in [implementation-plan.md](implementation-plan.md).

| Issue | Type | Journey | Effort | Depends on | Status |
| --- | --- | --- | --- | --- | --- |
| [001 — Workspace foundation and shell](001-epic-workspace-foundation-and-shell.md) | Epic | J01 | 10 d | None | Completed |
| [002 — Scaffold .NET solution and Angular workspace with @tutti/ui library](002-scaffold-dotnet-and-angular-workspaces.md) | Slice | J01 | 1.5 d | None | Completed |
| [003 — Workspace API, Magic Patterns seed, ProblemDetails and audit log](003-workspace-api-seed-and-observability.md) | Slice | J01 | 2.5 d | #002 | Completed |
| [004 — @tutti/ui tokens, brand vectors, theme service and core primitives](004-tutti-ui-tokens-brand-and-theme.md) | Slice | J01 | 3 d | #002 | Completed |
| [005 — Workspace shell: top bar, navigation rail, Recents, toasts and state frame](005-workspace-shell-nav-recents-and-toasts.md) | Slice | J01 | 3 d | #003, #004 | Completed |
| [006 — Simulated agent chat, attachments and working folders](006-epic-simulated-agent-chat.md) | Epic | J02, J06 | 7 d | None | Completed |
| [007 — Simulated agent chat with Recents sync](007-simulated-agent-chat-and-recents.md) | Slice | J02 | 3 d | #005 | Completed |
| [008 — Named dashboards, 12-column grid and operational cards](008-epic-named-dashboards-and-grid.md) | Epic | J03, J07–J09 | 10 d | None | Completed |
| [009 — Named dashboards: switch, create, rename, delete, set default](009-named-dashboards-management.md) | Slice | J07 | 2 d | #005 | Completed |
| [010 — Live/Edit 12-column grid, FAB card templates and card overflow menu](010-dashboard-live-edit-grid-fab-and-card-menu.md) | Slice | J08 | 2.5 d | #009 | Completed |
| [011 — Direct drag-to-reorder and drag-to-resize cards](011-dashboard-drag-reorder-and-resize.md) | Slice | J08 | 1.5 d | #010 | Completed |
| [012 — Ask Tutti Bot, Meetings and Approvals cards](012-ask-tutti-bot-meetings-and-approvals-cards.md) | Slice | J03 | 2 d | #007, #010 | Completed |
| [013 — Scheduled work card: run, pause and resume](013-scheduled-work-card.md) | Slice | J03 | 1 d | #010 | Completed |
| [014 — Life Stack pulse, Agents, Telemetry and Note cards](014-pulse-agents-telemetry-and-note-cards.md) | Slice | J09 | 1 d | #010 | Completed |
| [015 — Life Stack domains and Wife and Kids family workspaces](015-epic-life-stack-and-family.md) | Epic | J04–J05 | 8 d | None | Completed |
| [016 — Life Stack overview, domain detail and interactive priorities](016-life-stack-overview-and-domain-priorities.md) | Slice | J04 | 2.5 d | #007 | Completed |
| [017 — Wife and Kids nested family member workspaces](017-wife-and-kids-family-member-workspaces.md) | Slice | J05 | 2 d | #016 | Completed |
| [018 — Chat file attachments via picker and drag-and-drop](018-chat-file-attachments.md) | Slice | J06 | 2 d | #007 | Completed |
| [019 — Chat working folder picker and trusted folder guard](019-chat-working-folder-and-trusted-folder-guard.md) | Slice | J06 | 2 d | #018 | Completed |
| [020 — Agents directory, documents, videos and settings](020-epic-agents-media-and-settings.md) | Epic | J10–J13 | 5.5 d | None | Completed |
| [021 — Specialist agents directory, filters and custom agent creation](021-specialist-agents-directory-and-creation.md) | Slice | J10 | 2 d | #007 | Completed |
| [022 — Settings: appearance and trusted filesystem folders](022-workspace-settings-appearance-and-trusted-folders.md) | Slice | J11 | 1.5 d | #019 | Completed |
| [023 — Documents library with live search](023-documents-library-and-search.md) | Slice | J12 | 1 d | #005 | Completed |
| [024 — Videos gallery and playback](024-videos-gallery-and-playback.md) | Slice | J13 | 1 d | #005 | Completed |
| [025 — Responsive, accessibility and performance acceptance audit](025-responsive-accessibility-and-performance-audit.md) | Slice | n/a | 1.5 d | #011, #012, #013, #014, #017, #019, #021, #022, #023, #024 | Completed |
| [026 — Remove dedicated agent and chat UI from Life Stack](026-remove-dedicated-agent-chat-from-life-stack.md) | Slice | J04–J05 | 1 d | #016, #017 | Completed |
| [027 — Implement Vanessa Brown DueQ Ledger and Family Outings](027-vanessa-brown-dueq-ledger-and-family-outings.md) | Slice | J05 | 2.5 d | #017, #026 | Completed |
| [028 — Rebuild HTML mocks from new Magic Patterns designs](028-rebuild-html-mocks-from-new-magic-patterns-designs.md) | Slice | J01 | 2 d | #027 | Completed |
| [029 — Extract design system for rebuilt HTML mocks](029-extract-design-system-for-rebuilt-html-mocks.md) | Slice | J01 | 1.5 d | #028 | Completed |
| [030 — Align requirements specs and detailed software design documents](030-align-specs-and-detailed-designs.md) | Slice | J01 | 1 d | #029 | Completed |
| [031 — Complete Magic Patterns v2 Application Parity](031-epic-magic-patterns-v2-parity.md) | Epic | n/a | 17.5 d | None | Completed |
| [032 — Add @tutti/ui v2 primitives, dialogs, and Undo toasts](032-tutti-ui-v2-components-dialogs-and-undo-toasts.md) | Slice | J14 | 2 d | #030 | Completed |
| [033 — Metric-first Life Stack overview, live KPIs, and domain entries API](033-life-stack-metric-overview-and-entries-api.md) | Slice | J04 | 1.5 d | #032 | Completed |
| [034 — Wife and Kids Shared Family Week and Olivia/Makayla trackers](034-wife-and-kids-shared-week-and-kids-trackers.md) | Slice | J05 | 1.5 d | #033 | Completed |
| [035 — Photography bespoke shoot pipeline workspace](035-photography-bespoke-workspace.md) | Slice | J15 | 1.5 d | #033 | Completed |
| [036 — Software Consulting bespoke workspace](036-software-consulting-bespoke-workspace.md) | Slice | J16 | 1 d | #033 | Completed |
| [037 — Health bespoke workouts and checkups workspace](037-health-bespoke-workspace.md) | Slice | J17 | 1 d | #033 | Completed |
| [038 — Nutrition bespoke macros and hydration workspace](038-nutrition-bespoke-workspace.md) | Slice | J18 | 1 d | #033 | Completed |
| [039 — Shopping bespoke checklist workspace with Clear bought Undo](039-shopping-bespoke-workspace.md) | Slice | J19 | 1.5 d | #033 | Completed |
| [040 — Finance and Saving bespoke workspace](040-finance-and-saving-bespoke-workspace.md) | Slice | J20 | 1 d | #033 | Completed |
| [041 — Simulated agent chat v2 with starters and turn disclosure](041-simulated-chat-v2-starters-and-turn-disclosure.md) | Slice | J02 | 1 d | #032 | Completed |
| [042 — Specialist agents v2 hairline roster, modal, and custom delete](042-specialist-agents-v2-hairline-roster-and-modal.md) | Slice | J10 | 1.5 d | #032 | Completed |
| [043 — Settings v2 Appearance radiogroup and four trusted folders](043-settings-v2-appearance-radiogroup-and-folders.md) | Slice | J11 | 0.5 d | #032 | Completed |
| [044 — Documents v2 inline reader and Undo delete](044-documents-v2-inline-reader-and-undo-delete.md) | Slice | J12 | 1.5 d | #032 | Completed |
| [045 — Videos v2 chapters playback and full E2E verification](045-videos-v2-chapters-playback-and-e2e-verification.md) | Slice | J13 | 1 d | #034, #035, #036, #037, #038, #039, #040, #041, #042, #043, #044 | Completed |
| [046 — Projects and Issues Viewer under Life Stack](046-epic-projects-and-issues-viewer.md) | Epic | J21 | 4 d | None | Completed |
| [047 — Projects domain and issues viewer API](047-projects-domain-and-issues-api.md) | Slice | J21 | 1 d | #045 | Completed |
| [048 — 4-level nav rail and Projects workspace](048-projects-nav-rail-and-workspace.md) | Slice | J21 | 1 d | #047 | Completed |
| [049 — Aggregate and per-project issues viewer](049-aggregate-and-project-issues-viewer.md) | Slice | J22 | 1.5 d | #048 | Completed |
| [050 — Projects and issues E2E audit, docs, and close epic](050-projects-and-issues-e2e-audit-and-close-epic.md) | Slice | J22 | 0.5 d | #049 | Completed |
| [051 — Promote Projects and Issues to top-level siblings of Life Stack](051-promote-projects-and-issues-to-top-level-siblings.md) | Slice | J21 | 0.5 d | #050 | Completed |
