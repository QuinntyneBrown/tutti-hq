# Tutti HQ mocks

<!--
Cast & catalog (reused verbatim across every mock):
- Today: Mon 28 Dec 2026
- Operator: Quinntyne Brown (QB)
- Named dashboards: Daily HQ (default ★), Consulting Command, Photo Side Hustle
- Life Stack (7 domains):
  1. Wife and Kids (Clara) — Skating + Sunday brunch
  2. Photography (Luma) — 3 shoots · 1 gallery due (Chen family golden-hour gallery)
  3. Software Consulting (Atlas) — 32.5 / 36 hrs (Northstar Eng retainer, PR #418)
  4. Health (Nora) — 4 / 5 sessions (Zone 2 45-min spin ride)
  5. Nutrition (Nora) — 165g protein · 2.4L water (Sunday batch prep)
  6. Shopping (Clara) — 7 items · 2 stores (Costco + Farmers Market)
  7. Finance and Saving (Penn) — 34.2% Q4 savings rate ($4,620 Q4 tax reserve)
- Specialist agents (8):
  - Tutti Bot (Chief Coordinator, All of HQ)
  - Atlas (Principal Software Architect, Software Consulting)
  - Luma (Photography Producer, Photography)
  - Clara (Family & Household Coordinator, Wife and Kids · Shopping)
  - Nora (Health & Nutrition Coach, Health · Nutrition)
  - Penn (Finance & Tax Analyst, Finance and Saving)
  - Vera (Research & Strategy Lead, Software Consulting)
  - Milo (Ops & Automation Engineer, Scheduled Work)
- Recent conversations (5):
  - Overnight brief & today's priorities (08:15, Tutti Bot)
  - PR #418 dead-letter retry backoff (07:58, Atlas)
  - Chen family gallery delivery & selects (Yesterday, Luma)
  - Q4 consulting & photo tax reserve (Dec 26, Penn)
  - Weeknight high-protein family dinners (Dec 25, Nora)
- Trusted local folders:
  - C:\projects\tutti-hq
  - C:\consulting\northstar-api
  - C:\photos\2026-chen-family
-->

Static HTML mocks for the pages, overlays and notifications designed in the
Tutti HQ Magic Patterns file (`https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8`).

## How to open

Open [index.html](index.html) directly from disk in any browser (no server,
bundler or network required).

- Switch themes with the mock bar toggle, the `t` key, or `?theme=dark` / `?theme=light`.
- Hide mock chrome and notes with `?chrome=0` (or the `×` button on the mock bar).
- Navigate sibling states from the floating mock bar at the bottom of every page.

## Cast and catalog

- **Today:** Mon 28 Dec 2026
- **Operator:** Quinntyne Brown (`QB`)
- **Named dashboards:** `Daily HQ` (default), `Consulting Command`, `Photo Side Hustle`
- **Life Stack domains:** `Wife and Kids`, `Photography`, `Software Consulting`, `Health`, `Nutrition`, `Shopping`, `Finance and Saving`
- **Agents:** `Tutti Bot`, `Atlas`, `Luma`, `Clara`, `Nora`, `Penn`, `Vera`, `Milo`
- **Local folders:** `C:\projects\tutti-hq`, `C:\consulting\northstar-api`, `C:\photos\2026-chen-family`

## Scope and open questions

- **Scoped to Magic Patterns designs only:** Per request, this set covers only the pages, menus/dialogs and toasts designed in the Tutti HQ Magic Patterns file (`Dashboard`, `Life Stack`, `Life Stack domain`, `Chat`, `Documents`, `Videos`, `Settings`, `Agents`, `Add card FAB menu`, `Dashboard actions`, `Card actions`, `Add filesystem folder`, `New specialist agent`, and `Workspace toast`). Out-of-scope boilerplate pages (sign-in, password reset, 403/404/500, legal) are intentionally omitted.
- **No L1/L2 specs yet:** Requirement IDs are omitted until `docs/specs/` is written; once L2 requirements exist, add their IDs to `manifest.json` and each file's `mock:requirements` meta tag.
- **UI restraint (`AGENTS.md`):** Follows [AGENTS.md](../../AGENTS.md) — generous whitespace, no filler captions or column numbers on the 12-column edit grid, direct drag handles for move and resize, and `...` menus for secondary card/dashboard actions.
- **Open question:** Should live voice/meeting transcripts open inside `Chat` (as currently wired from the `Join` button) or in a dedicated slide-over meeting room drawer?

## Re-checking and screenshots

```sh
python .agents/skills/writing-html-mocks/scripts/check_mocks.py docs/mocks --write
python .agents/skills/extracting-design-systems/scripts/check_contrast.py docs/mocks/assets/tokens.css --pairs .agents/skills/extracting-design-systems/assets/contrast-pairs.json
python .agents/skills/writing-html-mocks/scripts/screenshot_mocks.py docs/mocks
```

Screenshots are written to `docs/mocks/.cache/mocks/` (ignored by git).

## Coverage

<!-- coverage:start -->

Legend: ✅ mock exists · ➖ not applicable (reason in manifest) · ❌ missing

### Pages

| Screen | default | loading | empty | error | edit | drag-drop | no-results | invalid | submitting | success | Requirements |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Dashboard (`dashboard`) | [✅](pages/dashboard/default.html) | [✅](pages/dashboard/loading.html) | [✅](pages/dashboard/empty.html) | [✅](pages/dashboard/error.html) | [✅](pages/dashboard/edit.html) |  |  |  |  |  |  |
| Life Stack (`life-stack`) | [✅](pages/life-stack/default.html) | [✅](pages/life-stack/loading.html) | [✅](pages/life-stack/empty.html) | [✅](pages/life-stack/error.html) |  |  |  |  |  |  |  |
| Life Stack domain (`life-domain`) | [✅](pages/life-domain/default.html) | [✅](pages/life-domain/loading.html) | [✅](pages/life-domain/empty.html) | [✅](pages/life-domain/error.html) |  |  |  |  |  |  |  |
| Chat (`chat`) | [✅](pages/chat/default.html) | [✅](pages/chat/loading.html) | [✅](pages/chat/empty.html) | [✅](pages/chat/error.html) |  | [✅](pages/chat/drag-drop.html) |  |  |  |  |  |
| Documents (`documents`) | [✅](pages/documents/default.html) | [✅](pages/documents/loading.html) | [✅](pages/documents/empty.html) | [✅](pages/documents/error.html) |  |  | [✅](pages/documents/no-results.html) |  |  |  |  |
| Videos (`videos`) | [✅](pages/videos/default.html) | [✅](pages/videos/loading.html) | [✅](pages/videos/empty.html) | [✅](pages/videos/error.html) |  |  |  |  |  |  |  |
| Settings (`settings`) | [✅](pages/settings/default.html) | [✅](pages/settings/loading.html) | ➖ | [✅](pages/settings/error.html) |  |  |  | [✅](pages/settings/invalid.html) | [✅](pages/settings/submitting.html) | [✅](pages/settings/success.html) |  |
| Agents (`agents`) | [✅](pages/agents/default.html) | [✅](pages/agents/loading.html) | [✅](pages/agents/empty.html) | [✅](pages/agents/error.html) |  |  | [✅](pages/agents/no-results.html) |  |  |  |  |

### Dialogs

| Screen | default | busy | invalid | confirm | Requirements |
|---|---|---|---|---|---|
| Add card (FAB menu) (`add-card`) | [✅](dialogs/add-card/default.html) | [✅](dialogs/add-card/busy.html) | ➖ |  |  |
| Dashboard actions (`dashboard-menu`) | [✅](dialogs/dashboard-menu/default.html) | [✅](dialogs/dashboard-menu/busy.html) | [✅](dialogs/dashboard-menu/invalid.html) | [✅](dialogs/dashboard-menu/confirm.html) |  |
| Card actions (`card-menu`) | [✅](dialogs/card-menu/default.html) | [✅](dialogs/card-menu/busy.html) | [✅](dialogs/card-menu/invalid.html) | [✅](dialogs/card-menu/confirm.html) |  |
| Add filesystem folder (`folder-picker`) | [✅](dialogs/folder-picker/default.html) | [✅](dialogs/folder-picker/busy.html) | [✅](dialogs/folder-picker/invalid.html) |  |  |
| New specialist agent (`new-agent`) | [✅](dialogs/new-agent/default.html) | [✅](dialogs/new-agent/busy.html) | [✅](dialogs/new-agent/invalid.html) |  |  |

### Notifications

| Screen | info | success | warning | danger | stacked | Requirements |
|---|---|---|---|---|---|---|
| Workspace toast (`hq-toast`) | [✅](notifications/hq-toast/info.html) | [✅](notifications/hq-toast/success.html) | [✅](notifications/hq-toast/warning.html) | [✅](notifications/hq-toast/danger.html) | [✅](notifications/hq-toast/stacked.html) |  |

<!-- coverage:end -->
