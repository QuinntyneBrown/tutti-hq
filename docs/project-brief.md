# Tutti HQ — Project Brief

## Project Identity

| Field | Value |
| --- | --- |
| **Display Name** | Tutti HQ |
| **Repository Name** | `tutti-hq` |
| **Canonical Repository URL** | https://github.com/QuinntyneBrown/tutti-hq |
| **Default Branch** | `main` |
| **Visibility** | `public` |
| **Operator** | Quinntyne Brown (`QB`) |
| **Magic Patterns File** | https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8 |
| **Design Index** | [docs/designs.md](designs.md) |

## Overview

**Tutti HQ** is a personal AI operations and Life Stack command center for Quinntyne Brown. It brings together named operational dashboards, seven Life Stack domains (including nested family member workspaces under **Wife and Kids**), multi-agent chat with file and local filesystem folder context, a specialist agents roster, documents, videos, and workspace settings inside a single calm, restrained interface.

## Technical Stack & Workspace Architecture

- **Backend:** .NET (ASP.NET Core Web API) serving workspace state (named dashboards, cards, Life Stack domains and family member priorities, simulated agent conversations, agents roster, documents, videos, and workspace settings/trusted folders) with deterministic simulated agent responses and **zero authentication or sign-in endpoints** for MVP.
- **Frontend:** Angular multi-project workspace containing:
  - **Dedicated shared components library project** — the single source of truth for all Tutti HQ design system primitives (brand vector components `TuttiHqMark` / `TuttiHqWordmark` / `TuttiHqLockup` / `TuttiHqStacked` / `TuttiHqAppIcon`, Paper Light & Night Dark theme tokens, top bar, collapsible navigation rail, cards, quiet `...` overflow menus, FAB template menu, chips, badges, form controls, dialogs/popovers, and bottom-center toasts). Every design system component is implemented once here and reused everywhere — **never duplicated** across feature code or application shells.
  - **Tutti HQ application project** — composes the shared components library to deliver the exact views and interactions designed in Magic Patterns.

## Strict MVP Scope

The MVP implements **ONLY** what is designed in the Magic Patterns file ([https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8)):

- **No sign-in, login, or authentication flows.** Do not build login, registration, password reset, session gates, or auth boilerplate. The operator (`Quinntyne Brown`, initials `QB`) opens directly into the workspace. Production auth/session requirements in `docs/specs/L1.md` / `docs/specs/L2.md` (`L1-014` / `L2-031`) are explicitly deferred out of MVP scope.
- **Fake / simulated agent interactions.** Use deterministic, simulated agent responses and activity for all 8 specialist agents (`Tutti Bot`, `Atlas`, `Luma`, `Clara`, `Nora`, `Penn`, `Vera`, and `Milo`) rather than live external LLM or provider integrations.
- **No unrequested screens or boilerplate.** Do not add pages or flows outside the Magic Patterns designs (no auth pages, marketing pages, billing, or extra administrative consoles).
- **UI and design restraint.** Follow [AGENTS.md](../AGENTS.md) strictly: generous whitespace, no filler copy or redundant meta labels (such as `"12-col grid"`, card count banners, or column numbers `1..12`), direct drag handles instead of stepper buttons, and quiet `...` overflow menus for secondary actions.

## MVP Capabilities (from Magic Patterns)

1. **Brand Identity, Theming, and Visual Restraint**
   - Brand assets: `TuttiHqMark`, `TuttiHqWordmark`, and `TuttiHqLockup` (plus stacked/app icon variants from the Logo Sheet).
   - Dual workspace themes: **Paper Light** (`#F6F3EE` canvas, `#FFFFFF` surface, `#16151A` ink) and **Night Dark** (`#0E0D12` canvas, `#17161E` surface, `#F6F3EE` ink) with shared accents (`#E8432A` Signal, `#1E7A56` Forest, `#B97214` Amber).
   - Typography: `Plus Jakarta Sans` for UI copy and `JetBrains Mono` for timestamps, schedules, file paths, and numeric counters.
   - Strict adherence to [AGENTS.md](../AGENTS.md) UI restraint rules.

2. **Persistent Application Shell and Primary Navigation**
   - Sticky top bar (`56px`) with mobile drawer trigger (below `992px`), `TuttiHqLockup` home link, Light/Dark theme toggle, and operator avatar (`QB` — Quinntyne Brown).
   - Left navigation rail (`256px` desktop, off-canvas drawer on `<992px`) with primary destinations: `Dashboard`, `Life Stack`, `Chat`, `Documents`, `Videos`, `Settings`, and `Agents`.
   - Collapsible `Life Stack` tree with nested **Wife and Kids** family members:
     - **Vanessa Brown** — wife
     - **Olivia Brown** — 10-year-old daughter
     - **Makayla Brown** — 6-year-old daughter
   - Collapsible `Recents` conversations list with timestamps and direct navigation to `Chat`.
   - Calm bottom-center workspace toast notifications (`info`, `success`, `warning`, `danger`).

3. **Multiple Named Dashboards and 12-Column Grid**
   - Named dashboards switcher with default designation: **Daily HQ** (default), **Consulting Command**, and **Photo Side Hustle**, plus create, rename, delete (while preserving at least one dashboard), and set-default flows.
   - `Live` and `Edit` modes on a 12-column desktop grid (`>=992px`) with direct drag-to-reorder and right-edge drag-to-resize (`colSpan` clamped to `3..12`) and quiet unnumbered column guides in Edit mode.
   - Circular Signal floating action button (FAB) opening the 8 card templates menu: **Ask Tutti Bot**, **Meetings**, **Approvals** (*Needs your sign-off*), **Scheduled work**, **Life Stack** (*Life Stack pulse*), **Agents**, **Telemetry**, and **Note**.
   - Card `...` overflow menus (`Edit`, `Delete`), inline title and note editing, and interactive operational card actions (`Chat`, `Join`, `Brief`, `Approve`/`Hold`, `Run`/`Pause`/`Resume`, domain/agent navigation).

4. **Seven Life Stack Domains and Nested Family Workspaces**
   - Seven core domains in an overview grid and dedicated per-domain detail workspaces:
     1. **Wife and Kids** (`Clara`)
     2. **Photography** (`Luma`)
     3. **Software Consulting** (`Atlas`)
     4. **Health** (`Nora`)
     5. **Nutrition** (`Nora`)
     6. **Shopping** (`Clara`)
     7. **Finance and Saving** (`Penn`)
   - Interactive `Active priorities` checklists (add item, toggle completion, live open counts) and clickable specialist prompt starters (`Ask <Agent>`).
   - Dedicated per-member workspaces beneath **Wife and Kids** for **Vanessa Brown** (wife), **Olivia Brown** (10), and **Makayla Brown** (6) with member-specific highlights, milestones, interactive priorities, and `Clara` prompts.

5. **Conversational Agent Chat with Files and Local Folder Context**
   - Focused chat workspace with agent selector, multi-turn simulated agent responses, `New chat` reset, and automatic sync with `Recents`.
   - Multi-file attachments via file picker and full-canvas drag-and-drop overlay, with category classification (`image`, `code`, `data`, `doc`), formatted sizes, and removable chips.
   - Local filesystem working folder selector popover populated from trusted folders in Settings plus custom folder path entry.

6. **Agents Directory, Documents Library, Videos Gallery, and Settings**
   - **Agents:** Roster of the 8 default specialists (`Tutti Bot`, `Atlas`, `Luma`, `Clara`, `Nora`, `Penn`, `Vera`, `Milo`), live domain filter pills, direct `Chat` launch, and inline custom specialist agent creation.
   - **Documents:** Searchable workspace documents list with real-time case-insensitive filtering by title and domain and direct document opening.
   - **Videos:** Responsive 2-column gallery of 16:9 workspace video cards with status badges, monospace durations, and playback initiation.
   - **Settings:** Workspace theme selector (Paper Light / Night Dark, synced with top bar) and **Trusted filesystem folders** allowlist management (add with validation, remove, synced with Chat).

7. **Responsive Layouts and Accessibility**
   - Responsive XS (`<576px`), SM (`>=576px`), MD (`>=768px`), LG (`>=992px`), and XL (`>=1200px`) layouts with zero unintended horizontal overflow.
   - WCAG 2.2 AA accessibility across both Paper Light and Night Dark themes (contrast compliance, semantic landmarks, keyboard navigation, visible focus states, proper ARIA attributes, and no nested interactive controls).

## Existing Repository Assets on `main`

| Path | Purpose |
| --- | --- |
| [AGENTS.md](../AGENTS.md) | Shared agent instructions and Tutti HQ UI/design restraint rules |
| [docs/specs/L1.md](specs/L1.md) | High-level system requirements (note: MVP omits sign-in/auth and uses simulated agents) |
| [docs/specs/L2.md](specs/L2.md) | Detailed requirements and acceptance criteria |
| [docs/mocks/](mocks/) | Static HTML mocks, `manifest.json`, and design tokens (`docs/mocks/assets/tokens.css`) |
| [docs/designs.md](designs.md) | Index of the canonical Magic Patterns file and its frames |
