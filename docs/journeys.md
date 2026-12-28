# Tutti HQ — MVP User Journeys

<!-- LIVING DOCUMENT: MUST be updated on EVERY change to reflect verified Completion % and updated Estimate (days). -->

> **Living Document Rule:** This file MUST be updated on every change and every issue in `docs/issues/` to reflect verified `Completion %` (strictly based on working, tested behavior) and updated `Estimate (days)` (for one intermediate developer). Scope is strictly the Magic Patterns MVP (`o23nt8cjBzPcRRCSzVuSa8`) — no sign-in or authentication.

| Name | Description | Completion % | Estimate (days) |
| --- | --- | --- | --- |
| J01 — Workspace Shell & Paper/Night Theming | Open as QB with nav rail, toasts, Paper and Night themes. | 25% | 7.5 |
| J02 — Simulated Agent Chat & Recents | Chat with simulated specialists, reset threads, and sync Recents history. | 0% | 3 |
| J03 — Operational Command Cards | Run Quick Chat, join Meetings, resolve Approvals, control Scheduled work. | 67% | 1 |
| J04 — Life Stack Domains & Priorities | Browse seven Life Stack domains, track priorities, launch specialist prompts. | 0% | 2.5 |
| J05 — Wife and Kids Family Workspaces | Manage Vanessa Brown, Olivia Brown (10), Makayla Brown (6) with Clara. | 0% | 2 |
| J06 — Chat File Attachments & Folder Picker | Attach files via picker or dropzone, bind trusted local folders. | 0% | 4 |
| J07 — Named Dashboards Management | Switch, create, rename, delete, and set default named dashboards. | 100% | 0 |
| J08 — 12-Column Live/Edit Dashboard Grid | Toggle Live and Edit grid, add FAB cards, edit, reorder, resize. | 0% | 4 |
| J09 — Workspace Summary & Note Cards | Navigate Life Stack pulse and Agents, inspect Telemetry, edit Notes. | 0% | 1 |
| J10 — Specialist Agents Directory & Creation | Filter specialist agents by domain, start chats, create custom agents. | 0% | 2 |
| J11 — Workspace Settings | Switch Paper and Night appearance and manage trusted local folders. | 0% | 1.5 |
| J12 — Documents Library & Search | Filter workspace documents live by title or domain and open. | 0% | 1 |
| J13 — Videos Gallery & Playback | Browse 16:9 workspace videos with status badges and start playback. | 0% | 1 |

---

*Verified 2026-12-28: Slice `#003` (Workspace API, canonical Magic Patterns seed, RFC 7807 `ProblemDetails`, HSTS, append-only audit log, and `/healthz`) verified by `dotnet test backend` (63/63 passed) and `npm test` (4/4 passed). J01 is now 25% complete (2.5 of 10 developer-days delivered; 7.5 days remaining in `#002`/`#004`/`#005`). Slice `#012` (Ask Tutti Bot, Meetings and Approvals cards) verified by `OperationalCardsApiTests` (xUnit 6/6 passed) and `operational-cards.spec.ts` (Vitest 6/6 passed); J03 is 67% complete (1 day remaining for `#013` Scheduled work) and J07 is 100% complete (`#009`). Update this table on every change.*
