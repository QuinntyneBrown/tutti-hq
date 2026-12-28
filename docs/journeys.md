# Tutti HQ — MVP User Journeys

<!-- LIVING DOCUMENT: MUST be updated on EVERY change to reflect verified Completion % and updated Estimate (days). -->

> **Living Document Rule:** This file MUST be updated on every change and every issue in `docs/issues/` to reflect verified `Completion %` (strictly based on working, tested behavior) and updated `Estimate (days)` (for one intermediate developer). Scope is strictly the Magic Patterns MVP (`o23nt8cjBzPcRRCSzVuSa8`) — no sign-in or authentication.

| Name | Description | Completion % | Estimate (days) |
| --- | --- | --- | --- |
| J01 — Workspace Shell & Paper/Night Theming | Open as QB with nav rail, toasts, Paper and Night themes. | 100% | 0 |
| J02 — Simulated Agent Chat & Recents | Chat with simulated specialists, reset threads, and sync Recents history. | 100% | 0 |
| J03 — Operational Command Cards | Run Quick Chat, join Meetings, resolve Approvals, control Scheduled work. | 100% | 0 |
| J04 — Life Stack Domains & Priorities | Browse seven Life Stack domains, track priorities, launch specialist prompts. | 100% | 0 |
| J05 — Wife and Kids Family Workspaces | Manage Vanessa Brown, Olivia Brown (10), Makayla Brown (6) with Clara. | 100% | 0 |
| J06 — Chat File Attachments & Folder Picker | Attach files via picker or dropzone, bind trusted local folders. | 100% | 0 |
| J07 — Named Dashboards Management | Switch, create, rename, delete, and set default named dashboards. | 100% | 0 |
| J08 — 12-Column Live/Edit Dashboard Grid | Toggle Live and Edit grid, add FAB cards, edit, reorder, resize. | 100% | 0 |
| J09 — Workspace Summary & Note Cards | Navigate Life Stack pulse and Agents, inspect Telemetry, edit Notes. | 100% | 0 |
| J10 — Specialist Agents Directory & Creation | Filter specialist agents by domain, start chats, create custom agents. | 100% | 0 |
| J11 — Workspace Settings | Switch Paper and Night appearance and manage trusted local folders. | 100% | 0 |
| J12 — Documents Library & Search | Filter workspace documents live by title or domain and open. | 100% | 0 |
| J13 — Videos Gallery & Playback | Browse 16:9 workspace videos with status badges and start playback. | 100% | 0 |

---

*Verified 2026-12-28: 100% complete across 13 journeys (0 developer-days remaining). Slice 016 (J04) re-verified with Space-key activation on Life Stack domain cards, un-truncated >500-char inline validation in `TuttiPriorityListComponent`, new `LifeStackOverviewAndPrioritiesTests` (xUnit 4/4 passed), `@tutti/ui` Vitest suite (20/20 passed), `life-stack.page.spec.ts` (5/5 passed), and `npm test` (4/4 passed). Slice 017 (J05) re-verified with explicit `aria-label` on quick-jump family chips (`L2-038`), `Back to Wife and Kids` recovery link (`L2-037`), `FamilyMemberWorkspacesTests` (xUnit 3/3 passed), `family-member-workspaces.spec.ts` (7/7 passed), `tutti-ui`/`tutti-hq-app` builds green, and `npm test` (4/4 passed). Slice 013 (J03) re-verified with `@tutti/ui` `TuttiBadgeComponent` (`tone="success"`, `role="status"`), `ScheduledWorkApiTests` (xUnit 3/3 passed), `scheduled-card.spec.ts` (4/4 passed), Playwright E2E dashboard suite (1/1 passed: `Started` toast, pause strikethrough, `aria-label="Resume"`, reload persistence, resume), and `npm test` (4/4 passed). Slice 024 (J13) re-verified with dedicated ATDD tests `VideosGalleryApiTests` (xUnit 4/4 passed: 4 seeded videos, `POST /api/videos/{id}/play` persistence, 404 unknown id, empty catalog), `videos.page.spec.ts` (Vitest 4/4 passed: 16:9 2-col `.hq-cards-2` grid, status/duration/domain/mono metadata, playback toast `"Playing \"Tutti HQ — Agent Queue Cutover Walkthrough\" (04:18)"`, empty state, loading/error retry), and `npm test` (4/4 passed). Slice 022 (J11) re-verified with `WorkspaceSettingsTests` + `TrustedFolderGuardTests` (xUnit 20/20 passed in Release), `settings.page.spec.ts` (Vitest 6/6 passed: strictly two sections, monospace add/toast/sync, inline validation & HTTP 400 system-dir rejection, remove/toast, theme toggle & theme-only `localStorage`), and `npm test` (4/4 passed). Slice 023 (J12) re-verified by adopting `@tutti/ui` `TuttiPaginationComponent` in `DocumentsPage`, adding `DocumentsApiTests` (xUnit 5/5 passed: case-insensitive title/domain filter, zero-match empty result, `POST /api/documents/{id}/open` timestamp + 404, validation bounds, 1,000-doc filter `<= 150ms` p95), `documents.page.spec.ts` (Vitest 5/5 passed: `"cabin"` filter, `Clear search`, toast preserving query, 1,000-doc `<= 150ms` p95 + `tutti-pagination`, loading/empty/error states), `tutti-hq-app` build green, and `npm test` (4/4 passed). Update this table on every change.*
