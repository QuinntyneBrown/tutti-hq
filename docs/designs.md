# Tutti HQ — Design Index

## Canonical Magic Patterns File

- **URL:** https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8
- **Magic Patterns OS File ID:** `o23nt8cjBzPcRRCSzVuSa8`
- **Scope Rule:** This Magic Patterns file is the single source of truth for the Tutti HQ MVP UI. Implement **only** what is designed here — no sign-in, login, or authentication flows, and simulated/fake agent interactions for MVP. See [docs/project-brief.md](project-brief.md) and [AGENTS.md](../AGENTS.md).

## Frame Inventory

Verified on canvas `Page 1` (`ckxjSwQ1gLvVjKihonjXvA`) in Magic Patterns file `o23nt8cjBzPcRRCSzVuSa8` (`18` screens under **Tutti HQ Dashboard** `mnzP8htErNoFPXX9Kikn6J` + `1` brand sheet under **Logo and Wordmark** `qmF3TSe6ANLmj6TbMK9uE9`):

| Folder | Screen Frame | Screen ID | Direct Frame Link | Local HTML Mock | Purpose & Key Contents |
| --- | --- | --- | --- | --- | --- |
| **Workspace** | **Dashboard** | `tSpvsD7TMReURBYatEkqwU` | [Screen](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=tSpvsD7TMReURBYatEkqwU) | [dashboard](mocks/pages/dashboard/default.html) | Named dashboards (`Daily HQ`, `Consulting Command`, `Photo Side Hustle`), Live/Edit 12-col grid, FAB templates, operational cards. |
| **Workspace** | **Chat** | `tPDsdFCttyer8xC8pgzbUs` | [Screen](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=tPDsdFCttyer8xC8pgzbUs) | [chat](mocks/pages/chat/default.html) | Agent selector (`Atlas · Principal Software Architect`), `New chat`, progressive-disclosure message turns, file attachments, drag-drop overlay, working folder dialog. |
| **Workspace** | **Documents** | `gZMbfkvD5dUTHNz6fc6byG` | [Screen](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=gZMbfkvD5dUTHNz6fc6byG) | [documents](mocks/pages/documents/default.html) | Live search, domain filter tabs (`All`, `Consulting`, `Photography`, `Family`, `Finance`), 5-row paginated hairline list (`1–5 of 7`), expandable reader (`Copy`, `Discuss`, `Delete`). |
| **Workspace** | **Videos** | `oWsVo5UDdzZaoMGEhBFiW3` | [Screen](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=oWsVo5UDdzZaoMGEhBFiW3) | [videos](mocks/pages/videos/default.html) | Domain filter tabs (`All`, `Consulting`, `Photography`, `Briefings`), 2-column 16:9 dark stage cards with format badge, Signal play/pause button, progress bar, expandable chapters. |
| **Workspace** | **Agents** | `sKJ7Y2G1zLe99w9R7AhQuF` | [Screen](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=sKJ7Y2G1zLe99w9R7AhQuF) | [agents](mocks/pages/agents/default.html) | `+ New agent` button, domain filter tabs, 5-row paginated hairline roster (`1–5 of 8`) with status dots, `Chat` launch, expandable capabilities. |
| **Workspace** | **Settings** | `na4FWMTKx9Z7ai7qFpqm2v` | [Screen](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=na4FWMTKx9Z7ai7qFpqm2v) | [settings](mocks/pages/settings/default.html) | Single-row `Appearance` radiogroup (`Paper Light` / `Night Dark`) and `Trusted folders` allowlist (`4 allowed`, `Allow folder`, `Revoke`). |
| **Family** | **Life Stack** | `c23Smpx85H9vaxpfho5aY9` | [Screen](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=c23Smpx85H9vaxpfho5aY9) | [life-stack](mocks/pages/life-stack/default.html) | 3-column metric-first grid of all 7 domains (`$528.00`, `32.5 / 36h`, `$3,850.00`, `4 / 5`, `165 / 185g`, `7 items`, `34.2%`) with sibling quick-jump chips on `Wife and Kids`. |
| **Family** | **Wife and Kids** | `dfcZkAKr8t3DYAyKwH9KY6` | [Screen](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=dfcZkAKr8t3DYAyKwH9KY6) | [wife-and-kids](mocks/pages/wife-and-kids/default.html) | 3-member switcher cards (`Balance $528.00`, `Lessons Tue · Thu`, `Lessons Tue · Wed · Sat`) + paginated Shared Family Week (`All`, `Lessons`, `Together`, `+ Add`). |
| **Family** | **Vanessa Brown** | `doitKYVn9TiqPNZ5ZMABsW` | [Screen](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=doitKYVn9TiqPNZ5ZMABsW) | [family-member](mocks/pages/family-member/default.html) | Header (`VB` · `Vanessa Brown` · `Wife`), DueQ running-balance ledger (`$528.00`, 50/50 bills, loans, payments, Auto-debits 3+1 promo), and Oggio Family outings (`Today`, `7 days`, `Search`). |
| **Family** | **Olivia Brown** | `rhDmWpPuZsSaKRxhg76gYU` | [Screen](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=rhDmWpPuZsSaKRxhg76gYU) | [olivia](mocks/pages/family-member/olivia.html) | Hero schedule (`Tue Swim · Thu Volleyball`) + Grade 5 & gear sizes + `Add item` + paginated `All`/`Lessons`/`School`/`Gear` rows (`1–5 of 6`). |
| **Family** | **Makayla Brown** | `nMf4B26inoTdNUL1uhadU4` | [Screen](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=nMf4B26inoTdNUL1uhadU4) | [makayla](mocks/pages/family-member/makayla.html) | Hero schedule (`Tue Swim · Wed Gym · Sat Dance`) + Grade 1 & gear sizes + `Add item` + paginated `All`/`Lessons`/`School`/`Gear` rows (`1–5 of 6`). |
| **Life Domains** | **Photography** | `sdY38AnNQ4bFPYZw1XRgy6` | [Screen](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=sdY38AnNQ4bFPYZw1XRgy6) | [life-domain](mocks/pages/life-domain/default.html) | Hero pipeline (`$3,850.00`, `$1,575.00 balance due`, `+ Book shoot`) + paginated `All`/`Booked`/`Editing`/`Delivered` shoots list (`1–4 of 4`). |
| **Life Domains** | **Software Consulting** | `hVyXagnbU44KoCJMx7VNG7` | [Screen](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=hVyXagnbU44KoCJMx7VNG7) | [software-consulting](mocks/pages/software-consulting/default.html) | Hero hours (`32.5 / 36.0 hrs`, `$6,500.00 unbilled`, `+ Log hours`) + paginated `All`/`Hours`/`PRs`/`Invoices` ledger (`1–5 of 6`). |
| **Life Domains** | **Health** | `bfAyJyGFKpjSXa9cQeY82A` | [Screen](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=bfAyJyGFKpjSXa9cQeY82A) | [health](mocks/pages/health/default.html) | Hero weekly sessions (`4 / 5 sessions`, `195m Zone 2 · 222W avg · 7h 42m sleep · 54 bpm RHR`, `+ Log workout`) + paginated `All`/`Cycling`/`Strength`/`Checkups` rows (`1–5 of 6`). |
| **Life Domains** | **Nutrition** | `oh2TbTpJjZUCkJAFiWBh7d` | [Screen](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=oh2TbTpJjZUCkJAFiWBh7d) | [nutrition](mocks/pages/nutrition/default.html) | Hero macros (`165 / 185g protein`, `1,890 / 2,450 kcal`, `+0.5L`, `+ Log meal`) + paginated `All`/`Today`/`Weeknight dinners` rows (`1–5 of 8`). |
| **Life Domains** | **Shopping** | `e4GbgrfkL6oUpWaxTVeMd5` | [Screen](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=e4GbgrfkL6oUpWaxTVeMd5) | [shopping](mocks/pages/shopping/default.html) | Hero count (`7 items`, `Costco (4) · Market (2) · B&H Photo (1) · $246.00 est.`, `Clear bought (2)`, `+ Add item`) + paginated checklist (`Need`/`Bought`/`Costco`/`Market`/`B&H Photo`). |
| **Life Domains** | **Finance and Saving** | `rHyi1dcaPU1hzBpTazy2mg` | [Screen](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=rHyi1dcaPU1hzBpTazy2mg) | [finance-and-saving](mocks/pages/finance-and-saving/default.html) | Hero savings rate (`34.2%`, `$14,200.00 saved Q4 · $4,620.00 tax due Dec 31 · $318/mo subs`, `+ Record transfer`) + paginated `All`/`Tax reserves`/`Savings`/`Subscriptions` rows (`1–5 of 8`). |
| **System UI** | **Dialogs, Messages & Toasts** | `eigK8tJBiudzVe1YrEbtMY` | [Screen](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=eigK8tJBiudzVe1YrEbtMY) | [system-ui](mocks/pages/system-ui/default.html) | Interactive gallery of all 5 modal dialogs (`Add card`, `Rename dashboard`, `Confirm delete`, `Working folder`, `New specialist agent`), 4 `PageStateView` patterns (`loading`, `empty`, `no-results`, `error`), and 4 toast tones (`info`, `success + Undo`, `warning`, `danger`, stacked). |
| **Brand** | **Logo Sheet** | `jTyT3eWCVKLvZVqLR8yJmF` | [Screen](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=jTyT3eWCVKLvZVqLR8yJmF) | [tokens.css](design-system/tokens/tokens.css) | Vector brand components (`TuttiHqMark`, `TuttiHqWordmark`, `TuttiHqLockup`, `TuttiHqStacked`, `TuttiHqAppIcon`), Paper Light & Night Dark palettes, Signal/Forest/Amber accents, `Plus Jakarta Sans` + `JetBrains Mono`. |

### Shared Magic Patterns Root Files

- `shared/Brand.tsx`: `TUTTI_TOKENS` and the five SVG brand components.
- `shared/AppShell.tsx`: Sticky top bar, collapsible left navigation rail with nested `Life Stack → Wife and Kids → Family Members`, `Recents`, and `ToastStack`.
- `shared/SystemUI.tsx`: `PaginationBar`, `PageStateView`, `ToastBanner`, `ToastStack`, `ModalDialog`, `ConfirmDeleteDialog`, `FolderPickerDialog`, `NewAgentDialog`.
- `shared/DueQLedger.tsx`, `shared/OggioOutingsSection.tsx`, `shared/vanessaData.ts`, `shared/hqTypes.ts`: Domain modules and shared types.

## Coverage Across Local Repository Assets

| Local Asset | Purpose |
| --- | --- |
| [AGENTS.md](../AGENTS.md) | UI and design restraint rules enforced across all views |
| [docs/mocks/index.html](mocks/index.html) | Interactive gallery of static HTML mocks mirroring all 18 Magic Patterns screens, 6 dialogs, and workspace toasts (`0` errors, `0` warnings) |
| [docs/mocks/manifest.json](mocks/manifest.json) | Machine-readable inventory of all 23 mock screens (`16` pages, `6` dialogs, `1` notification family) with required states and verified `L2-*` requirement traceability |
| [docs/design-system/tokens/tokens.css](design-system/tokens/tokens.css) | Paper Light & Night Dark CSS custom properties (`108/108` WCAG 2.2 AA contrast pairs passing) |
| [docs/specs/L1.md](specs/L1.md) & [docs/specs/L2.md](specs/L2.md) | Detailed requirements specification (strict Magic Patterns MVP scope) |
