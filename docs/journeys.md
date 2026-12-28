# Tutti HQ — MVP User Journeys

<!-- LIVING DOCUMENT: MUST be updated on EVERY change to reflect verified Completion % and updated Estimate (days). -->

> **Living Document Rule:** This file MUST be updated on every change and every issue in `docs/issues/` to reflect verified `Completion %` (strictly based on working, tested behavior) and updated `Estimate (days)` (for one intermediate developer). Scope is strictly the Magic Patterns MVP (`o23nt8cjBzPcRRCSzVuSa8`) — no sign-in or authentication.

| Name | Description | Completion % | Estimate (days) |
| --- | --- | --- | --- |
| J01 — Workspace Shell & Paper/Night Theming | Open as QB with nav rail, toasts, Paper and Night themes. | 85% | 1.5 |
| J02 — Simulated Agent Chat & Recents | Chat with simulated specialists, reset threads, and sync Recents history. | 100% | 0 |
| J03 — Operational Command Cards | Run Quick Chat, join Meetings, resolve Approvals, control Scheduled work. | 67% | 1 |
| J04 — Life Stack Domains & Priorities | Browse seven Life Stack domains, track priorities, launch specialist prompts. | 0% | 2.5 |
| J05 — Wife and Kids Family Workspaces | Manage Vanessa Brown, Olivia Brown (10), Makayla Brown (6) with Clara. | 0% | 2 |
| J06 — Chat File Attachments & Folder Picker | Attach files via picker or dropzone, bind trusted local folders. | 0% | 4 |
| J07 — Named Dashboards Management | Switch, create, rename, delete, and set default named dashboards. | 100% | 0 |
| J08 — 12-Column Live/Edit Dashboard Grid | Toggle Live and Edit grid, add FAB cards, edit, reorder, resize. | 63% | 1.5 |
| J09 — Workspace Summary & Note Cards | Navigate Life Stack pulse and Agents, inspect Telemetry, edit Notes. | 0% | 1 |
| J10 — Specialist Agents Directory & Creation | Filter specialist agents by domain, start chats, create custom agents. | 0% | 2 |
| J11 — Workspace Settings | Switch Paper and Night appearance and manage trusted local folders. | 0% | 1.5 |
| J12 — Documents Library & Search | Filter workspace documents live by title or domain and open. | 0% | 1 |
| J13 — Videos Gallery & Playback | Browse 16:9 workspace videos with status badges and start playback. | 0% | 1 |

---

*Verified 2026-12-28: Slice `#003` (Workspace API, canonical Magic Patterns seed, RFC 7807 `ProblemDetails`, HSTS, append-only audit log, and `/healthz`) verified by `dotnet test backend` (63/63 passed) and `npm test` (4/4 passed). J01 is now 25% complete (2.5 of 10 developer-days delivered; 7.5 days remaining in `#002`/`#004`/`#005`). Slice `#012` (Ask Tutti Bot, Meetings and Approvals cards) verified by `OperationalCardsApiTests` (xUnit 6/6 passed) and `operational-cards.spec.ts` (Vitest 6/6 passed); J03 is 67% complete (1 day remaining for `#013` Scheduled work) and J07 is 100% complete (`#009`). Slice `#010` (Live/Edit 12-column grid, FAB card templates and card overflow menu) verified by `dashboard-grid.spec.ts` (Vitest 7/7 passed), `TuttiHq.Api` build (`0` warnings/errors), and `@tutti/ui` library build; J08 is 63% complete (2.5 of 4 developer-days delivered; 1.5 days remaining for `#011`). Slice `#007` (Simulated agent chat with Recents sync) verified by `SimulatedChatAndRecentsTests` (xUnit 11/11 passed) and `chat.page.spec.ts` (Vitest 6/6 passed); J02 is now 100% complete (`0` days remaining). Slice `#004` (`@tutti/ui` tokens, brand vectors, theme service and core primitives) verified by `ng build tutti-ui`, `ng test tutti-ui` (16/16 passed including `axe-core` WCAG 2.2 AA in Paper and Night themes), `ng build tutti-hq-app`, token parity assertions, and `npm test` (4/4 passed); J01 is now 55% complete (5.5 of 10 developer-days delivered; 4.5 days remaining in `#002`/`#005`). Slice `#005` (Workspace shell, navigation, feedback, and data-display primitives in `@tutti/ui`, `<tutti-skip-link>` wiring, and ATDD tests in `shell-primitives.spec.ts` 6/6 and `app.spec.ts` 4/4) verified with `ng build tutti-ui` and `ng build tutti-hq-app`; J01 is now 85% complete (8.5 of 10 developer-days delivered; 1.5 days remaining in `#002`). Update this table on every change.*
