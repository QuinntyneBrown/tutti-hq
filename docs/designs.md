# Tutti HQ — Design Index

## Canonical Magic Patterns File

- **URL:** https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8
- **Magic Patterns OS File ID:** `o23nt8cjBzPcRRCSzVuSa8`
- **Scope Rule:** This Magic Patterns file is the single source of truth for the Tutti HQ MVP UI. Implement **only** what is designed here — no sign-in, login, or authentication flows, and simulated/fake agent interactions for MVP. See [docs/project-brief.md](project-brief.md) and [AGENTS.md](../AGENTS.md).

## Frame Inventory

Verified on canvas `Page 1` (`ckxjSwQ1gLvVjKihonjXvA`) in Magic Patterns file `o23nt8cjBzPcRRCSzVuSa8`:

| Design Frame | Design ID | Screen Frame | Screen ID | Direct Frame Links | Verified Source Files | Purpose & Key Contents |
| --- | --- | --- | --- | --- | --- | --- |
| **Tutti HQ Dashboard** | `mnzP8htErNoFPXX9Kikn6J` | **Dashboard** | `tSpvsD7TMReURBYatEkqwU` | [Design](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=mnzP8htErNoFPXX9Kikn6J) · [Screen](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=tSpvsD7TMReURBYatEkqwU) | `index.tsx`, `index.css`, `metadata.json`, `components/data.ts`, `components/DashboardGrid.tsx`, `components/LifeStackView.tsx`, `components/ChatView.tsx`, `components/WorkspaceViews.tsx` | Complete interactive Tutti HQ workspace shell and views: sticky top bar, collapsible left rail with Life Stack + nested Wife and Kids (`Vanessa Brown`, `Olivia Brown`, `Makayla Brown`) + Recents, named dashboards (`Daily HQ`, `Consulting Command`, `Photo Side Hustle`) with Live/Edit 12-column grid and 8 FAB card templates, 7 Life Stack domains & family member workspaces (with Vanessa Brown's DueQ balance on her Wife and Kids card), Chat with simulated agent responses, multi-file drag-and-drop & local folder picker, Documents, Videos, Settings, and Agents directory. |
| **Tutti HQ Dashboard** | `mnzP8htErNoFPXX9Kikn6J` | **Vanessa Brown** | `doitKYVn9TiqPNZ5ZMABsW` | [Design](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=mnzP8htErNoFPXX9Kikn6J) · [Screen](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=doitKYVn9TiqPNZ5ZMABsW) | `index.tsx`, `index.css`, `metadata.json`, `shared/DueQLedger.tsx`, `shared/OggioOutingsSection.tsx`, `shared/vanessaData.ts` | Dedicated Vanessa Brown workspace (`/life-stack/wife-and-kids/vanessa-brown`): compact breadcrumb/header (`VB` · `Vanessa Brown` · `Wife`), **Due to Q (DueQ)** running-balance ledger (`$528.00`, 50/50 bill drawer with lesson presets & 3+1 free promo, 100% lend drawer, payment drawer with overpayment notice, filter pills, expandable split details, 5-row pagination, and Auto-debits schedules), and **Family outings (Oggio)** (`Today`, `7 days`, `Search` with `Free only` filter, expandable venue/why-it-fits details, save toggle, and external listing links). |
| **Logo and Wordmark** | `qmF3TSe6ANLmj6TbMK9uE9` | **Logo Sheet** | `jTyT3eWCVKLvZVqLR8yJmF` | [Design](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=qmF3TSe6ANLmj6TbMK9uE9) · [Screen](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=jTyT3eWCVKLvZVqLR8yJmF) | `index.tsx`, `index.css`, `metadata.json` | Brand identity specification and showcase for vector components (`TuttiHqMark`, `TuttiHqWordmark`, `TuttiHqLockup`, `TuttiHqStacked`, `TuttiHqAppIcon`), Paper Light (`#F6F3EE`) and Night Dark (`#0E0D12`) palettes, Signal (`#E8432A`) / Forest (`#1E7A56`) / Amber (`#B97214`) accents, and typography (`Plus Jakarta Sans`, `JetBrains Mono`). |

### Shared Magic Patterns Root Files

- `shared/Brand.tsx` (imported as `@shared/Brand` by both `Dashboard` and `Logo Sheet`): defines `TUTTI_TOKENS` (`signal`, `ink`, `paper`, `night`, `stone`, `ruleLight`, `ruleDark`) and the five SVG brand components (`TuttiHqMark`, `TuttiHqWordmark`, `TuttiHqLockup`, `TuttiHqStacked`, `TuttiHqAppIcon`).
- `package.json`: prototype runtime dependencies (`react`, `lucide-react`, `tailwindcss` v4).

## Shared Angular Components Library Mapping

All reusable UI surfaces in these frames belong in the Angular multi-project workspace's dedicated shared components library (implemented once, reused everywhere — never duplicated):

- **Brand & Tokens:** `TuttiHqMark`, `TuttiHqWordmark`, `TuttiHqLockup`, `TuttiHqStacked`, `TuttiHqAppIcon`, and Paper Light / Night Dark CSS custom properties.
- **Shell & Navigation:** Sticky top bar, collapsible left rail / mobile drawer, nested tree nodes (`Life Stack` → `Wife and Kids` → family members), `Recents` list, and operator avatar.
- **Surfaces & Controls:** Operational dashboard card shell, quiet `...` overflow menus, circular Signal FAB and template popover, status badges/pills, domain filter chips, attachment chips, inline form controls, and bottom-center workspace toasts.

## Coverage Across Local Repository Assets

| Local Asset | Purpose |
| --- | --- |
| [AGENTS.md](../AGENTS.md) | UI and design restraint rules enforced across all views (no filler copy, no column numbers/meta labels, direct drag handles, quiet `...` menus) |
| [docs/mocks/index.html](mocks/index.html) | Interactive index of static HTML mocks mirroring every Magic Patterns page, nested family workspace, dialog, and notification (`16` screens, `69` mocks verified with `0` errors and `0` warnings) |
| [docs/mocks/manifest.json](mocks/manifest.json) | Machine-readable inventory of all 10 pages, 5 dialogs/menus, and 1 notification family with required states and verified `L2-*` requirement traceability |
| [docs/mocks/assets/tokens.css](mocks/assets/tokens.css) | Extracted Paper Light & Night Dark CSS custom properties (`108/108` WCAG 2.2 AA contrast pairs passing) |
| [docs/specs/L1.md](specs/L1.md) & [docs/specs/L2.md](specs/L2.md) | Detailed requirements specification (with MVP scope restricted to Magic Patterns designs per [docs/project-brief.md](project-brief.md)) |
