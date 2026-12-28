# Tutti HQ mocks

<!--
Cast & catalog (reused verbatim across every mock):
- Today: Mon 28 Dec 2026
- Operator: Quinntyne Brown (QB)
- Named dashboards: Daily HQ (default ★), Consulting Command, Photo Side Hustle
- Life Stack (7 domains):
  1. Wife and Kids (Clara) — Skating + Sunday brunch
     - Vanessa Brown (Wife, VB, #B84A39) — Friday date night · 19:30
     - Olivia Brown (Daughter · 10 years old, OB, #3D5A6C) — Skating + winter reading
     - Makayla Brown (Daughter · 6 years old, MB, #1E7A56) — Learn-to-skate + crafts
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
- **Life Stack domains:** `Wife and Kids` (nested: `Vanessa Brown` [Wife], `Olivia Brown` [10], `Makayla Brown` [6]), `Photography`, `Software Consulting`, `Health`, `Nutrition`, `Shopping`, `Finance and Saving`
- **Agents:** `Tutti Bot` (`TB`), `Atlas` (`AT`), `Luma` (`LM`), `Clara` (`CL`), `Nora` (`NR`), `Penn` (`PN`), `Vera` (`VR`), `Milo` (`ML`)
- **Local folders:** `C:\projects\tutti-hq`, `C:\consulting\northstar-api`, `C:\photos\2026-chen-family`

## Scope and traceability

- **Scoped to Magic Patterns designs only:** Covers every page, nested Life Stack hierarchy view, menu/dialog, and toast designed in the Tutti HQ Magic Patterns file (`Dashboard`, `Life Stack`, `Wife and Kids`, `Family member` [`Vanessa Brown`, `Olivia Brown`, `Makayla Brown`], `Life Stack domain`, `Chat`, `Documents`, `Videos`, `Settings`, `Agents`, `Add card FAB menu`, `Dashboard actions`, `Card actions`, `Add filesystem folder`, `New specialist agent`, and `Workspace toast`). Sign-in, login, registration, and out-of-scope boilerplate pages are intentionally excluded per [docs/project-brief.md](../project-brief.md) and `L2-043`.
- **Reconciled L2 requirements traceability:** Verified `L2-*` requirement IDs from [docs/specs/L2.md](../specs/L2.md) are linked in [manifest.json](manifest.json) and each mock file's `<meta name="mock:requirements">` tag (`L2-031` is intentionally excluded as auth/sign-in is out of MVP scope).
- **UI restraint (`AGENTS.md`):** Follows [AGENTS.md](../../AGENTS.md) — generous whitespace, no filler captions or column numbers on the 12-column edit grid, direct drag handles for move and resize, quiet `...` menus for secondary card/dashboard actions, and zero nested interactive controls on cards with quick-jump chips (`L2-020`, `L2-038`).
- **Simulated agents:** All agent responses shown across Chat, Dashboard quick-chat, Meetings, and Life Stack prompt starters represent deterministic simulated specialist responses served by the .NET backend (`L2-040`).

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

| Screen | default | loading | empty | error | edit | olivia | makayla | drag-drop | no-results | invalid | submitting | success | Requirements |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Dashboard (`dashboard`) | [✅](pages/dashboard/default.html) | [✅](pages/dashboard/loading.html) | [✅](pages/dashboard/empty.html) | [✅](pages/dashboard/error.html) | [✅](pages/dashboard/edit.html) |  |  |  |  |  |  |  | `L2-001`, `L2-002`, `L2-003`, `L2-004`, `L2-005`, `L2-006`, `L2-008`, `L2-011`, `L2-014`, `L2-015`, `L2-016`, `L2-017`, `L2-030`, `L2-037`, `L2-038`, `L2-043` |
| Life Stack (`life-stack`) | [✅](pages/life-stack/default.html) | [✅](pages/life-stack/loading.html) | [✅](pages/life-stack/empty.html) | [✅](pages/life-stack/error.html) |  |  |  |  |  |  |  |  | `L2-001`, `L2-002`, `L2-004`, `L2-005`, `L2-018`, `L2-020`, `L2-030`, `L2-037`, `L2-038`, `L2-043` |
| Wife and Kids (`wife-and-kids`) | [✅](pages/wife-and-kids/default.html) | [✅](pages/wife-and-kids/loading.html) | [✅](pages/wife-and-kids/empty.html) | [✅](pages/wife-and-kids/error.html) |  |  |  |  |  |  |  |  | `L2-004`, `L2-005`, `L2-019`, `L2-020`, `L2-030`, `L2-037`, `L2-038`, `L2-040` |
| Family member (`family-member`) | [✅](pages/family-member/default.html) | [✅](pages/family-member/loading.html) | [✅](pages/family-member/empty.html) | [✅](pages/family-member/error.html) |  | [✅](pages/family-member/olivia.html) | [✅](pages/family-member/makayla.html) |  |  |  |  |  | `L2-004`, `L2-005`, `L2-020`, `L2-021`, `L2-030`, `L2-037`, `L2-038`, `L2-040` |
| Life Stack domain (`life-domain`) | [✅](pages/life-domain/default.html) | [✅](pages/life-domain/loading.html) | [✅](pages/life-domain/empty.html) | [✅](pages/life-domain/error.html) |  |  |  |  |  |  |  |  | `L2-004`, `L2-005`, `L2-019`, `L2-030`, `L2-037`, `L2-038`, `L2-040` |
| Chat (`chat`) | [✅](pages/chat/default.html) | [✅](pages/chat/loading.html) | [✅](pages/chat/empty.html) | [✅](pages/chat/error.html) |  |  |  | [✅](pages/chat/drag-drop.html) |  |  |  |  | `L2-001`, `L2-004`, `L2-005`, `L2-006`, `L2-022`, `L2-023`, `L2-024`, `L2-030`, `L2-032`, `L2-037`, `L2-038`, `L2-040` |
| Documents (`documents`) | [✅](pages/documents/default.html) | [✅](pages/documents/loading.html) | [✅](pages/documents/empty.html) | [✅](pages/documents/error.html) |  |  |  |  | [✅](pages/documents/no-results.html) |  |  |  | `L2-004`, `L2-005`, `L2-027`, `L2-030`, `L2-036`, `L2-037`, `L2-038` |
| Videos (`videos`) | [✅](pages/videos/default.html) | [✅](pages/videos/loading.html) | [✅](pages/videos/empty.html) | [✅](pages/videos/error.html) |  |  |  |  |  |  |  |  | `L2-004`, `L2-005`, `L2-028`, `L2-030`, `L2-037`, `L2-038` |
| Settings (`settings`) | [✅](pages/settings/default.html) | [✅](pages/settings/loading.html) | ➖ | [✅](pages/settings/error.html) |  |  |  |  |  | [✅](pages/settings/invalid.html) | [✅](pages/settings/submitting.html) | [✅](pages/settings/success.html) | `L2-002`, `L2-004`, `L2-005`, `L2-029`, `L2-030`, `L2-032`, `L2-033`, `L2-037`, `L2-038` |
| Agents (`agents`) | [✅](pages/agents/default.html) | [✅](pages/agents/loading.html) | [✅](pages/agents/empty.html) | [✅](pages/agents/error.html) |  |  |  |  | [✅](pages/agents/no-results.html) |  |  |  | `L2-004`, `L2-005`, `L2-025`, `L2-026`, `L2-030`, `L2-036`, `L2-037`, `L2-038`, `L2-040` |

### Dialogs

| Screen | default | busy | invalid | confirm | Requirements |
|---|---|---|---|---|---|
| Add card (FAB menu) (`add-card`) | [✅](dialogs/add-card/default.html) | [✅](dialogs/add-card/busy.html) | ➖ |  | `L2-003`, `L2-012`, `L2-037`, `L2-038` |
| Dashboard actions (`dashboard-menu`) | [✅](dialogs/dashboard-menu/default.html) | [✅](dialogs/dashboard-menu/busy.html) | [✅](dialogs/dashboard-menu/invalid.html) | [✅](dialogs/dashboard-menu/confirm.html) | `L2-003`, `L2-008`, `L2-009`, `L2-010`, `L2-032`, `L2-037`, `L2-038` |
| Card actions (`card-menu`) | [✅](dialogs/card-menu/default.html) | [✅](dialogs/card-menu/busy.html) | [✅](dialogs/card-menu/invalid.html) | [✅](dialogs/card-menu/confirm.html) | `L2-003`, `L2-013`, `L2-032`, `L2-037`, `L2-038` |
| Add filesystem folder (`folder-picker`) | [✅](dialogs/folder-picker/default.html) | [✅](dialogs/folder-picker/busy.html) | [✅](dialogs/folder-picker/invalid.html) |  | `L2-024`, `L2-029`, `L2-032`, `L2-033`, `L2-037`, `L2-038` |
| New specialist agent (`new-agent`) | [✅](dialogs/new-agent/default.html) | [✅](dialogs/new-agent/busy.html) | [✅](dialogs/new-agent/invalid.html) |  | `L2-026`, `L2-032`, `L2-037`, `L2-038`, `L2-040` |

### Notifications

| Screen | info | success | warning | danger | stacked | Requirements |
|---|---|---|---|---|---|---|
| Workspace toast (`hq-toast`) | [✅](notifications/hq-toast/info.html) | [✅](notifications/hq-toast/success.html) | [✅](notifications/hq-toast/warning.html) | [✅](notifications/hq-toast/danger.html) | [✅](notifications/hq-toast/stacked.html) | `L2-007`, `L2-037`, `L2-038` |

<!-- coverage:end -->
