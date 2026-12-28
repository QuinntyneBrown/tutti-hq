# Tutti HQ — Design Index

## Canonical Magic Patterns File

- **URL:** https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8
- **Magic Patterns OS File ID:** `o23nt8cjBzPcRRCSzVuSa8`
- **Scope Rule:** This Magic Patterns file is the single source of truth for the Tutti HQ MVP UI. Implement **only** what is designed here — no sign-in, login, or authentication flows, and simulated/fake agent interactions for MVP. See [docs/project-brief.md](project-brief.md) and [AGENTS.md](../AGENTS.md).

## Frame Inventory

Verified on canvas `Page 1` (`ckxjSwQ1gLvVjKihonjXvA`):

| Design Frame | Design ID | Screen Frame | Screen ID | Purpose & Key Contents |
| --- | --- | --- | --- | --- |
| **Tutti HQ Dashboard** | `mnzP8htErNoFPXX9Kikn6J` | **Dashboard** | `tSpvsD7TMReURBYatEkqwU` | Complete interactive Tutti HQ workspace shell and views (`components/DashboardGrid.tsx`, `components/LifeStackView.tsx`, `components/ChatView.tsx`, `components/WorkspaceViews.tsx`, `components/data.ts`, `index.tsx`, `index.css`): top bar, collapsible left rail with Life Stack + nested Wife and Kids (`Vanessa Brown`, `Olivia Brown`, `Makayla Brown`) + Recents, named dashboards (`Daily HQ`, `Consulting Command`, `Photo Side Hustle`) with Live/Edit 12-column grid and 8 FAB card templates, 7 Life Stack domains & family member workspaces, Chat with file drag-and-drop & local folder picker, Documents, Videos, Settings, and Agents directory. |
| **Logo and Wordmark** | `qmF3TSe6ANLmj6TbMK9uE9` | **Logo Sheet** | `jTyT3eWCVKLvZVqLR8yJmF` | Brand identity specification and vector components (`TuttiHqMark`, `TuttiHqWordmark`, `TuttiHqLockup`, `TuttiHqStacked`, `TuttiHqAppIcon`), Paper Light (`#F6F3EE`) and Night Dark (`#0E0D12`) palettes, Signal (`#E8432A`) / Forest (`#1E7A56`) / Amber (`#B97214`) accents, and typography (`Plus Jakarta Sans`, `JetBrains Mono`). |

## Coverage Across Local Repository Assets

| Local Asset | Purpose |
| --- | --- |
| [AGENTS.md](../AGENTS.md) | UI and design restraint rules enforced across all views (no filler copy, no column numbers/meta labels, direct drag handles, quiet `...` menus) |
| [docs/mocks/index.html](mocks/index.html) | Interactive index of static HTML mocks mirroring every Magic Patterns page, dialog, and notification |
| [docs/mocks/manifest.json](mocks/manifest.json) | Machine-readable inventory of all 8 pages, 5 dialogs/menus, and 1 notification family with required states |
| [docs/mocks/assets/tokens.css](mocks/assets/tokens.css) | Extracted Paper Light & Night Dark CSS custom properties |
| [docs/specs/L1.md](specs/L1.md) & [docs/specs/L2.md](specs/L2.md) | Detailed requirements specification (with MVP scope restricted to Magic Patterns designs per [docs/project-brief.md](project-brief.md)) |
