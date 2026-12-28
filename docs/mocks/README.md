# Tutti HQ mocks

<!--
Cast & catalog (reused verbatim across every mock, synced to Magic Patterns o23nt8cjBzPcRRCSzVuSa8):
- Today: Mon 28 Dec 2026
- Operator: Quinntyne Brown (QB)
- Named dashboards: Daily HQ (default ★), Consulting Command, Photo Side Hustle
- Life Stack (7 bespoke domains):
  1. Wife and Kids — $528.00 Vanessa balance · 4 weekly lessons
     - Vanessa Brown (Wife, VB, #B84A39) — DueQ running-balance ledger ($528.00) + Oggio Family Outings
     - Olivia Brown (Daughter · 10, OB, #3D5A6C) — Tue Swim · Thu Volleyball (Grade 5 · Shoe Y4 · Skates Y3 · Clothes 10–12)
     - Makayla Brown (Daughter · 6, MB, #1E7A56) — Tue Swim · Wed Gym · Sat Dance (Grade 1 · Shoe Y13 · Skates Y12 · Clothes 6X)
  2. Photography — $3,850.00 · $1,575.00 balance due · 1 in editing · 4 shoots (Chen, Morales, Park, Patel)
  3. Software Consulting — 32.5 / 36.0 hrs · $6,500.00 unbilled ($200/hr) · Northstar Eng Retainer (PR #418)
  4. Health — 4 / 5 sessions · 195m Zone 2 · 222W avg · 7h 42m sleep · 54 bpm RHR
  5. Nutrition — 165 / 185g protein · 1,890 / 2,450 kcal · 2.5 / 3.0L water
  6. Shopping — 7 items · Costco (4) · Market (2) · B&H Photo (1) · $246.00 est.
  7. Finance and Saving — 34.2% · $14,200.00 saved Q4 · $4,620.00 tax due Dec 31 · $318/mo subs
- Specialist agents (8):
  - Tutti Bot (Chief Coordinator, All of HQ)
  - Atlas (Principal Software Architect, Software Consulting)
  - Luma (Photography Producer, Photography)
  - Clara (Family & Household Coordinator, Shopping · Family)
  - Nora (Health & Nutrition Coach, Health · Nutrition)
  - Penn (Finance & Tax Analyst, Finance and Saving)
  - Vera (Research & Strategy Lead, Software Consulting)
  - Milo (Ops & Automation Engineer, Scheduled Work)
- Recent conversations (4):
  - PR #418 dead-letter retry backoff (08:18)
  - Chen family 65 selects & delivery (Yesterday)
  - Q4 tax reserve calculation ($4,620) (Dec 26)
  - Weeknight high-protein dinners (Dec 25)
- Trusted local folders (4):
  - C:\projects\tutti-hq
  - C:\consulting\northstar-api
  - C:\photos\2026-chen-family
  - C:\Users\quinn\Documents\LifeStack
-->

Static HTML mocks for all 18 redesigned screens, 6 overlay dialogs, and
workspace toasts in the canonical Tutti HQ Magic Patterns file
(`https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8`).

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
- **Life Stack domains (7):** `Wife and Kids` (`Vanessa Brown`, `Olivia Brown`, `Makayla Brown`), `Photography`, `Software Consulting`, `Health`, `Nutrition`, `Shopping`, `Finance and Saving`
- **Agents (8):** `Tutti Bot` (`TB`), `Atlas` (`AT`), `Luma` (`LM`), `Clara` (`CL`), `Nora` (`NR`), `Penn` (`PN`), `Vera` (`VR`), `Milo` (`ML`)
- **Trusted folders (4):** `C:\projects\tutti-hq`, `C:\consulting\northstar-api`, `C:\photos\2026-chen-family`, `C:\Users\quinn\Documents\LifeStack`

## Scope and traceability

- **Parity with all 18 Magic Patterns screens (`L2-046`):** Covers `Dashboard`, `Life Stack`, `Wife and Kids`, `Vanessa Brown` (DueQ ledger + Oggio outings + drawer state), `Olivia Brown`, `Makayla Brown`, `Photography` (`life-domain`), `Software Consulting`, `Health`, `Nutrition`, `Shopping`, `Finance and Saving`, `Chat`, `Documents`, `Videos`, `Settings`, `Agents`, and `Dialogs, Messages & Toasts` (`system-ui`), plus 6 overlay dialogs (`add-card`, `dashboard-menu`, `card-menu`, `folder-picker`, `new-agent`, `confirm-delete`) and `Workspace toast` (`hq-toast`).
- **Strict MVP scope (`L2-043`):** Sign-in, login, registration, and out-of-scope boilerplate pages are intentionally excluded.
- **UI restraint (`AGENTS.md`):** Generous whitespace, unnumbered 12-column edit guides, direct drag/resize handles, quiet `...` menus, sibling overlay links with zero nested interactive controls (`L2-020`, `L2-038`).

## Re-checking and screenshots

```sh
python3 .agents/skills/writing-html-mocks/scripts/check_mocks.py docs/mocks --write
python3 .agents/skills/extracting-design-systems/scripts/check_contrast.py docs/design-system/tokens/tokens.css --pairs .agents/skills/extracting-design-systems/assets/contrast-pairs.json
```

## Coverage

<!-- coverage:start -->

Legend: ✅ mock exists · ➖ not applicable (reason in manifest) · ❌ missing

### Pages

| Screen | default | loading | empty | error | edit | vanessa-drawer | olivia | makayla | no-results | drag-drop | expanded | playing | invalid | submitting | success | dialogs | messages | toasts | Requirements |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Dashboard (`dashboard`) | [✅](pages/dashboard/default.html) | [✅](pages/dashboard/loading.html) | [✅](pages/dashboard/empty.html) | [✅](pages/dashboard/error.html) | [✅](pages/dashboard/edit.html) |  |  |  |  |  |  |  |  |  |  |  |  |  | `L2-001`, `L2-002`, `L2-003`, `L2-004`, `L2-005`, `L2-006`, `L2-008`, `L2-011`, `L2-014`, `L2-015`, `L2-016`, `L2-017`, `L2-030`, `L2-037`, `L2-038`, `L2-043`, `L2-046` |
| Life Stack (`life-stack`) | [✅](pages/life-stack/default.html) | [✅](pages/life-stack/loading.html) | [✅](pages/life-stack/empty.html) | [✅](pages/life-stack/error.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  | `L2-001`, `L2-002`, `L2-004`, `L2-005`, `L2-018`, `L2-020`, `L2-030`, `L2-037`, `L2-038`, `L2-043`, `L2-046` |
| Wife and Kids (`wife-and-kids`) | [✅](pages/wife-and-kids/default.html) | [✅](pages/wife-and-kids/loading.html) | [✅](pages/wife-and-kids/empty.html) | [✅](pages/wife-and-kids/error.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  | `L2-004`, `L2-005`, `L2-019`, `L2-020`, `L2-030`, `L2-037`, `L2-038`, `L2-040`, `L2-046` |
| Family member (`family-member`) | [✅](pages/family-member/default.html) | [✅](pages/family-member/loading.html) | [✅](pages/family-member/empty.html) | [✅](pages/family-member/error.html) |  | [✅](pages/family-member/vanessa-drawer.html) | [✅](pages/family-member/olivia.html) | [✅](pages/family-member/makayla.html) |  |  |  |  |  |  |  |  |  |  | `L2-004`, `L2-005`, `L2-020`, `L2-021`, `L2-030`, `L2-037`, `L2-038`, `L2-044`, `L2-045`, `L2-046` |
| Photography (`life-domain`) | [✅](pages/life-domain/default.html) | [✅](pages/life-domain/loading.html) | [✅](pages/life-domain/empty.html) | [✅](pages/life-domain/error.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  | `L2-004`, `L2-005`, `L2-019`, `L2-030`, `L2-037`, `L2-038`, `L2-040`, `L2-046` |
| Software Consulting (`software-consulting`) | [✅](pages/software-consulting/default.html) | [✅](pages/software-consulting/loading.html) | [✅](pages/software-consulting/empty.html) | [✅](pages/software-consulting/error.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  | `L2-004`, `L2-005`, `L2-019`, `L2-030`, `L2-037`, `L2-038`, `L2-046` |
| Health (`health`) | [✅](pages/health/default.html) | [✅](pages/health/loading.html) | [✅](pages/health/empty.html) | [✅](pages/health/error.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  | `L2-004`, `L2-005`, `L2-019`, `L2-030`, `L2-037`, `L2-038`, `L2-046` |
| Nutrition (`nutrition`) | [✅](pages/nutrition/default.html) | [✅](pages/nutrition/loading.html) | [✅](pages/nutrition/empty.html) | [✅](pages/nutrition/error.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  | `L2-004`, `L2-005`, `L2-019`, `L2-030`, `L2-037`, `L2-038`, `L2-046` |
| Shopping (`shopping`) | [✅](pages/shopping/default.html) | [✅](pages/shopping/loading.html) | [✅](pages/shopping/empty.html) | [✅](pages/shopping/error.html) |  |  |  |  | [✅](pages/shopping/no-results.html) |  |  |  |  |  |  |  |  |  | `L2-004`, `L2-005`, `L2-019`, `L2-030`, `L2-037`, `L2-038`, `L2-046` |
| Finance and Saving (`finance-and-saving`) | [✅](pages/finance-and-saving/default.html) | [✅](pages/finance-and-saving/loading.html) | [✅](pages/finance-and-saving/empty.html) | [✅](pages/finance-and-saving/error.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  | `L2-004`, `L2-005`, `L2-019`, `L2-030`, `L2-037`, `L2-038`, `L2-046` |
| Chat (`chat`) | [✅](pages/chat/default.html) | [✅](pages/chat/loading.html) | [✅](pages/chat/empty.html) | [✅](pages/chat/error.html) |  |  |  |  |  | [✅](pages/chat/drag-drop.html) |  |  |  |  |  |  |  |  | `L2-001`, `L2-004`, `L2-005`, `L2-006`, `L2-022`, `L2-023`, `L2-024`, `L2-030`, `L2-032`, `L2-037`, `L2-038`, `L2-040`, `L2-046` |
| Documents (`documents`) | [✅](pages/documents/default.html) | [✅](pages/documents/loading.html) | [✅](pages/documents/empty.html) | [✅](pages/documents/error.html) |  |  |  |  | [✅](pages/documents/no-results.html) |  | [✅](pages/documents/expanded.html) |  |  |  |  |  |  |  | `L2-004`, `L2-005`, `L2-027`, `L2-030`, `L2-036`, `L2-037`, `L2-038`, `L2-046` |
| Videos (`videos`) | [✅](pages/videos/default.html) | [✅](pages/videos/loading.html) | [✅](pages/videos/empty.html) | [✅](pages/videos/error.html) |  |  |  |  |  |  |  | [✅](pages/videos/playing.html) |  |  |  |  |  |  | `L2-004`, `L2-005`, `L2-028`, `L2-030`, `L2-037`, `L2-038`, `L2-046` |
| Settings (`settings`) | [✅](pages/settings/default.html) | [✅](pages/settings/loading.html) | ➖ | [✅](pages/settings/error.html) |  |  |  |  |  |  |  |  | [✅](pages/settings/invalid.html) | [✅](pages/settings/submitting.html) | [✅](pages/settings/success.html) |  |  |  | `L2-002`, `L2-004`, `L2-005`, `L2-029`, `L2-030`, `L2-032`, `L2-033`, `L2-037`, `L2-038`, `L2-046` |
| Agents (`agents`) | [✅](pages/agents/default.html) | [✅](pages/agents/loading.html) | [✅](pages/agents/empty.html) | [✅](pages/agents/error.html) |  |  |  |  | [✅](pages/agents/no-results.html) |  |  |  |  |  |  |  |  |  | `L2-004`, `L2-005`, `L2-025`, `L2-026`, `L2-030`, `L2-036`, `L2-037`, `L2-038`, `L2-040`, `L2-046` |
| Dialogs, Messages & Toasts (`system-ui`) | [✅](pages/system-ui/default.html) | [✅](pages/system-ui/loading.html) | [✅](pages/system-ui/empty.html) | [✅](pages/system-ui/error.html) |  |  |  |  |  |  |  |  |  |  |  | [✅](pages/system-ui/dialogs.html) | [✅](pages/system-ui/messages.html) | [✅](pages/system-ui/toasts.html) | `L2-001`, `L2-002`, `L2-003`, `L2-007`, `L2-030`, `L2-032`, `L2-037`, `L2-038`, `L2-046` |

### Dialogs

| Screen | default | busy | invalid | confirm | Requirements |
|---|---|---|---|---|---|
| Add card (FAB menu) (`add-card`) | [✅](dialogs/add-card/default.html) | [✅](dialogs/add-card/busy.html) | ➖ |  | `L2-003`, `L2-012`, `L2-037`, `L2-038`, `L2-046` |
| Dashboard actions (`dashboard-menu`) | [✅](dialogs/dashboard-menu/default.html) | [✅](dialogs/dashboard-menu/busy.html) | [✅](dialogs/dashboard-menu/invalid.html) | [✅](dialogs/dashboard-menu/confirm.html) | `L2-003`, `L2-008`, `L2-009`, `L2-010`, `L2-032`, `L2-037`, `L2-038`, `L2-046` |
| Card actions (`card-menu`) | [✅](dialogs/card-menu/default.html) | [✅](dialogs/card-menu/busy.html) | [✅](dialogs/card-menu/invalid.html) | [✅](dialogs/card-menu/confirm.html) | `L2-003`, `L2-013`, `L2-032`, `L2-037`, `L2-038`, `L2-046` |
| Add filesystem folder (`folder-picker`) | [✅](dialogs/folder-picker/default.html) | [✅](dialogs/folder-picker/busy.html) | [✅](dialogs/folder-picker/invalid.html) |  | `L2-024`, `L2-029`, `L2-032`, `L2-033`, `L2-037`, `L2-038`, `L2-046` |
| New specialist agent (`new-agent`) | [✅](dialogs/new-agent/default.html) | [✅](dialogs/new-agent/busy.html) | [✅](dialogs/new-agent/invalid.html) |  | `L2-026`, `L2-032`, `L2-037`, `L2-038`, `L2-040`, `L2-046` |
| Confirm delete (`confirm-delete`) | [✅](dialogs/confirm-delete/default.html) | [✅](dialogs/confirm-delete/busy.html) | ➖ |  | `L2-003`, `L2-032`, `L2-037`, `L2-038`, `L2-044`, `L2-046` |

### Notifications

| Screen | info | success | warning | danger | stacked | Requirements |
|---|---|---|---|---|---|---|
| Workspace toast (`hq-toast`) | [✅](notifications/hq-toast/info.html) | [✅](notifications/hq-toast/success.html) | [✅](notifications/hq-toast/warning.html) | [✅](notifications/hq-toast/danger.html) | [✅](notifications/hq-toast/stacked.html) | `L2-007`, `L2-037`, `L2-038`, `L2-046` |

<!-- coverage:end -->
