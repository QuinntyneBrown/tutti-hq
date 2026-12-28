<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/logo-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="docs/assets/logo-light.svg">
    <img alt="Tutti HQ" src="docs/assets/logo-light.svg" width="320">
  </picture>
</p>

<h3 align="center">Personal AI operations &amp; Life Stack command center</h3>

<p align="center">
  Named operational dashboards, seven Life Stack domains with nested family workspaces, and simulated multi-agent workflows inside a single calm, restrained workspace.
</p>

<p align="center">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-16151A?style=flat-square"></a>
  <a href="https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8"><img alt="Design: Magic Patterns" src="https://img.shields.io/badge/design-Magic%20Patterns-E8432A?style=flat-square"></a>
  <a href="#architecture--tech-stack"><img alt="Backend: .NET ASP.NET Core" src="https://img.shields.io/badge/backend-.NET%20Web%20API-512BD4?style=flat-square"></a>
  <a href="#architecture--tech-stack"><img alt="Frontend: Angular Workspace" src="https://img.shields.io/badge/frontend-Angular%20Workspace-DD0031?style=flat-square"></a>
  <a href="docs/mocks/index.html"><img alt="Static Mocks: 14 screens, 59 states" src="https://img.shields.io/badge/mocks-14%20screens%20%C2%B7%2059%20states-1E7A56?style=flat-square"></a>
  <a href="docs/mocks/assets/tokens.css"><img alt="Accessibility: WCAG 2.2 AA" src="https://img.shields.io/badge/WCAG%202.2%20AA-108%2F108%20passing-1E7A56?style=flat-square"></a>
</p>

<p align="center">
  <a href="#overview">Overview</a> &bull;
  <a href="#key-features">Key Features</a> &bull;
  <a href="#architecture--tech-stack">Architecture</a> &bull;
  <a href="#getting-started">Getting Started</a> &bull;
  <a href="#build--test">Build &amp; Test</a> &bull;
  <a href="#repository-layout">Repository Layout</a> &bull;
  <a href="#documentation">Documentation</a>
</p>

---

## Overview

**Tutti HQ** is a personal AI operations and Life Stack command center for Quinntyne Brown (`QB`). It brings together customizable operational dashboards, seven Life Stack domains (including nested family member workspaces under **Wife and Kids**), multi-agent chat with file and local filesystem folder context, a specialist agents roster, documents, videos, and workspace settings in a focused, distraction-free interface.

### Strict MVP Scope

The MVP implements **only** what is specified in the canonical [Magic Patterns design file](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8) and [docs/project-brief.md](docs/project-brief.md):

- **No sign-in, login, or authentication.** The workspace opens directly for `Quinntyne Brown` (`QB`). Production authentication and session controls in `docs/specs/L1.md` / `L2.md` (`L1-014` / `L2-031`) are deferred out of MVP scope.
- **Simulated agent interactions.** All eight specialist agents (`Tutti Bot`, `Atlas`, `Luma`, `Clara`, `Nora`, `Penn`, `Vera`, and `Milo`) return deterministic simulated responses rather than calling live external LLM providers.
- **UI and design restraint.** Every surface follows [AGENTS.md](AGENTS.md): generous whitespace, zero filler captions or column-number meta labels (`1..12`), direct drag handles instead of stepper buttons, and quiet `...` overflow menus for secondary actions.

### Project Status: Implemented vs. Planned MVP Slices

| Area | Status | Details |
| --- | --- | --- |
| **Project brief, design index & UI restraint rules** | **Implemented** | [docs/project-brief.md](docs/project-brief.md), [docs/designs.md](docs/designs.md), [AGENTS.md](AGENTS.md) |
| **L1 & L2 requirements specifications** | **Implemented** | [docs/specs/L1.md](docs/specs/L1.md), [docs/specs/L2.md](docs/specs/L2.md) |
| **Design tokens & brand lockups** | **Implemented** | [docs/mocks/assets/tokens.css](docs/mocks/assets/tokens.css) (`108/108` WCAG 2.2 AA pairs), [docs/assets/](docs/assets/) |
| **Interactive static HTML mocks & validators** | **Implemented** | [docs/mocks/index.html](docs/mocks/index.html) (`14` screens, `59` states, `0` errors) + automated Python checks |
| **.NET ASP.NET Core Web API backend** | **Planned MVP slice** | REST API for workspace state, Life Stack, simulated multi-agent chat, documents, videos, and settings (no auth) |
| **Angular multi-project workspace** | **Planned MVP slice** | Dedicated shared components library project + Tutti HQ application project composing the library |

---

## Key Features

All features below reflect the verified Magic Patterns MVP design (`o23nt8cjBzPcRRCSzVuSa8`):

- **Persistent Workspace Shell & Navigation**
  - Sticky `56px` top bar with mobile drawer trigger (`<992px`), `TuttiHqLockup` home link, Paper Light / Night Dark theme toggle, and `QB` operator avatar.
  - Collapsible `256px` left navigation rail (`Dashboard`, `Life Stack`, `Chat`, `Documents`, `Videos`, `Settings`, `Agents`), expandable `Life Stack` tree with nested family members, `Recents` conversation history, and calm bottom-center workspace toasts.
- **Multiple Named Dashboards & 12-Column Grid**
  - Switch between **Daily HQ** (default), **Consulting Command**, and **Photo Side Hustle**, with create, rename, delete (preserving at least one dashboard), and set-default flows.
  - Toggle `Live` and `Edit` modes on a 12-column desktop grid (`>=992px`) with direct drag-to-reorder, right-edge drag-to-resize (`3..12` columns), quiet unnumbered column guides, card `...` overflow menus (`Edit`, `Delete`), inline title/note editing, and a Signal FAB opening eight card templates (**Ask Tutti Bot**, **Meetings**, **Approvals**, **Scheduled work**, **Life Stack**, **Agents**, **Telemetry**, **Note**).
- **Seven Life Stack Domains & Nested Family Workspaces**
  - Overview grid and dedicated detail views for **Wife and Kids** (`Clara`), **Photography** (`Luma`), **Software Consulting** (`Atlas`), **Health** (`Nora`), **Nutrition** (`Nora`), **Shopping** (`Clara`), and **Finance and Saving** (`Penn`) with interactive `Active priorities` checklists and specialist prompt starters.
  - First-class nested workspaces under **Wife and Kids** for **Vanessa Brown** (wife), **Olivia Brown** (10), and **Makayla Brown** (6) with member-specific highlights, milestones, checklists, and `Clara` prompts.
- **Conversational Agent Chat with File & Local Folder Context**
  - Select any specialist agent for simulated multi-turn conversations, reset via `New chat`, and sync automatically with `Recents`.
  - Attach multiple files via picker or full-canvas drag-and-drop (`image`, `code`, `data`, `doc` chips) and scope runs to a trusted local filesystem folder or custom path.
- **Agents Roster, Documents, Videos & Settings**
  - **Agents:** Roster of the eight default specialists with domain filter pills, direct `Chat` launch, and inline custom specialist creation.
  - **Documents:** Real-time case-insensitive search across workspace documents by title and domain.
  - **Videos:** Responsive 2-column gallery of 16:9 workspace videos with status badges, monospace durations, and playback initiation.
  - **Settings:** Paper Light / Night Dark theme switcher (synced with the top bar) and **Trusted filesystem folders** allowlist management (synced with Chat).
- **Dual Themes, Responsive Layouts & Accessibility**
  - **Paper Light** (`#F6F3EE` canvas, `#FFFFFF` surface, `#16151A` ink) and **Night Dark** (`#0E0D12` canvas, `#17161E` surface, `#F6F3EE` ink) with Signal (`#E8432A`), Forest (`#1E7A56`), and Amber (`#B97214`) accents, set in `Plus Jakarta Sans` and `JetBrains Mono`.
  - Responsive XS (`<576px`) through XL (`>=1200px`) layouts and WCAG 2.2 AA contrast compliance across both themes.

---

## Architecture & Tech Stack

Tutti HQ separates design primitives, application composition, and backend workspace state cleanly across two planned runtime tiers backed by the verified design system in `docs/`:

```text
+-----------------------------------------------------------------------+
|  Angular Multi-Project Workspace (Planned MVP Slice)                  |
|                                                                       |
|  +----------------------------------+  +---------------------------+  |
|  | Tutti HQ Application Project     |  | Shared Components Library |  |
|  | - Dashboard, Life Stack, Family  |->| - Brand SVG lockups       |  |
|  | - Chat, Agents, Docs, Videos     |  | - Paper & Night tokens    |  |
|  | - Settings & workspace routing   |  | - Shell, cards, FAB, ...  |  |
|  +-----------------+----------------+  +---------------------------+  |
+--------------------|--------------------------------------------------+
                     | HTTP / JSON (No auth endpoints in MVP)
                     v
+-----------------------------------------------------------------------+
|  .NET ASP.NET Core Web API Backend (Planned MVP Slice)                |
|  - Workspace state (dashboards, cards, Life Stack, family, settings)  |
|  - Deterministic simulated responses for the 8 specialist agents      |
|  - Documents, videos, and trusted local folder allowlist APIs         |
+-----------------------------------------------------------------------+
```

| Layer | Technology | Responsibility |
| --- | --- | --- |
| **Backend API** *(Planned)* | .NET (ASP.NET Core Web API) | Serves workspace entities and deterministic simulated agent responses without sign-in or authentication boilerplate. |
| **Shared UI Library** *(Planned)* | Angular Library Project (within the Angular multi-project workspace) | Single source of truth for all Tutti HQ design system primitives (`TuttiHqMark`, `TuttiHqWordmark`, `TuttiHqLockup`, `TuttiHqStacked`, `TuttiHqAppIcon`, theme tokens, top bar, navigation rail/drawer, card shell, `...` overflow menus, Signal FAB menu, chips, badges, inputs, dialogs/popovers, and toasts). Implemented once and reused everywhere — never duplicated. |
| **Web Application** *(Planned)* | Angular Application Project | Composes the shared components library to render the exact Magic Patterns views and interactions. |
| **Design System & Mocks** *(Implemented)* | Magic Patterns, CSS Custom Properties, Static HTML, Python | Canonical design specs, verified Paper/Night tokens, 59 interactive static HTML mocks, and automated integrity/contrast checks. |

---

## Prerequisites

### Available Today (Documentation, Mocks & Validation)

- **Git** — to clone and track repository changes
- **Python 3.12+** — to run the mock coverage and WCAG 2.2 AA contrast validation scripts (standard library only; no `pip install` required)
- **Modern web browser** — to open and inspect [docs/mocks/index.html](docs/mocks/index.html) directly from disk

### Required for Planned MVP Implementation Slices

- **.NET SDK** (`.NET 10` recommended) — for the ASP.NET Core Web API backend
- **Node.js 22+ & npm** (with Angular CLI) — for the Angular multi-project workspace and dedicated shared components library

---

## Getting Started

### 1. Clone the repository

```sh
git clone https://github.com/QuinntyneBrown/tutti-hq.git
cd tutti-hq
```

### 2. Explore the interactive static mocks (Implemented)

No server, bundler, or network connection is required. Open `docs/mocks/index.html` directly in your browser:

```sh
# macOS
open docs/mocks/index.html

# Linux
xdg-open docs/mocks/index.html

# Windows (PowerShell)
Start-Process docs/mocks/index.html
```

Useful mock shortcuts:
- Press **`t`** (or append `?theme=dark` / `?theme=light`) to switch between **Paper Light** and **Night Dark**.
- Append **`?chrome=0`** (or click `×` on the floating mock bar) to hide mock chrome and inspect the pure surface.
- Use the floating mock bar at the bottom of any screen to jump across sibling states (`default`, `loading`, `empty`, `error`, `edit`, `drag-drop`, `no-results`, `invalid`, `submitting`, `success`).

### 3. Backend & frontend runtime (Planned MVP slices)

> **Note:** The `.NET` ASP.NET Core Web API project and the `Angular` multi-project workspace (shared components library + application project) have not been scaffolded yet. Once those MVP implementation slices land on `main`, local `dotnet run` and `ng serve` commands will be documented here.

---

## Build & Test

### Verified Checks (Implemented Today)

Run the repository's automated checks from the repository root to verify mock integrity, manifest coverage, and WCAG 2.2 AA contrast ratios across both themes:

```sh
# Validate all 14 screens and 59 static HTML mocks against docs/mocks/manifest.json
python .agents/skills/writing-html-mocks/scripts/check_mocks.py docs/mocks

# Verify WCAG 2.2 AA contrast across Paper Light and Night Dark tokens
python .agents/skills/extracting-design-systems/scripts/check_contrast.py docs/mocks/assets/tokens.css --pairs .agents/skills/extracting-design-systems/assets/contrast-pairs.json
```

Expected verified output:
- `check_mocks.py`: `14 screens, 59 mocks, 0 errors, 0 warnings`
- `check_contrast.py`: `108 passed, 0 failed, 0 unresolved`

### Planned Build & Test Commands (Upcoming MVP Slices)

Once the backend and frontend workspaces are scaffolded, the repository's build and test gate will extend to:

- **.NET Backend (planned):** `dotnet build` and `dotnet test`
- **Angular Workspace (planned):** building the dedicated shared components library first, followed by building and testing the Tutti HQ application project (`ng build` / `ng test`)

---

## Repository Layout

| Path | Status | Purpose |
| --- | --- | --- |
| [README.md](README.md) | Implemented | Project overview, MVP scope, architecture, and verified commands |
| [AGENTS.md](AGENTS.md) | Implemented | Shared engineering instructions and Tutti HQ UI/design restraint rules |
| [CLAUDE.md](CLAUDE.md), [GEMINI.md](GEMINI.md) | Implemented | Agent entrypoints importing `AGENTS.md` |
| [docs/project-brief.md](docs/project-brief.md) | Implemented | Canonical project brief, strict Magic Patterns MVP scope, and capability summary |
| [docs/designs.md](docs/designs.md) | Implemented | Verified Magic Patterns frame inventory and Angular shared library mapping |
| [docs/specs/L1.md](docs/specs/L1.md) | Implemented | High-level system requirements (`L1-001` through `L1-016`) |
| [docs/specs/L2.md](docs/specs/L2.md) | Implemented | Detailed functional and non-functional acceptance criteria |
| [docs/mocks/](docs/mocks/) | Implemented | Static HTML mocks (`index.html`, `manifest.json`, `README.md`, `assets/tokens.css`, `pages/`, `dialogs/`, `notifications/`) |
| [docs/assets/](docs/assets/) | Implemented | Tutti HQ light and dark SVG brand lockups (`logo-light.svg`, `logo-dark.svg`) |
| [.agents/skills/](.agents/skills/), [.claude/skills/](.claude/skills/) | Implemented | Coding agent skills and automated mock/design-system validation scripts |
| [LICENSE](LICENSE) | Implemented | MIT License |

---

## Documentation

- **[Project Brief](docs/project-brief.md)** — Authoritative MVP scope, architecture boundaries, and domain catalog.
- **[Design Index](docs/designs.md)** — Direct links to the [Magic Patterns source file](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8), frame IDs, `shared/Brand.tsx` tokens, and shared Angular library mapping.
- **[UI & Design Restraint Rules](AGENTS.md)** — Non-negotiable visual restraint principles enforced across every screen and component.
- **[L1 Requirements](docs/specs/L1.md) & [L2 Requirements](docs/specs/L2.md)** — Full product requirements specification (note: `L1-014` / `L2-031` authentication requirements are deferred out of MVP).
- **[Static HTML Mocks Guide](docs/mocks/README.md)** — Coverage matrix across all 14 screens and 59 states, plus interactive preview instructions.

---

## Contributing

1. **Read the scope and design rules first:** Review [AGENTS.md](AGENTS.md), [docs/project-brief.md](docs/project-brief.md), and [docs/designs.md](docs/designs.md). Keep all MVP work strictly aligned with the Magic Patterns designs — do not introduce sign-in/authentication flows, live external agent provider dependencies, or duplicate UI components outside the shared Angular components library.
2. **Keep changes focused and verifiable:** Stage only task-scoped changes and avoid committing generated caches (such as `docs/mocks/.cache/`) or secrets.
3. **Run repository checks before submitting:** Ensure both `check_mocks.py` and `check_contrast.py` pass with zero errors before opening a pull request or pushing to `main`.

---

## License

This project is licensed under the [MIT License](LICENSE) — Copyright &copy; 2026 Quinntyne Brown.

The included coding agent skills originate from [Tutti](https://github.com/QuinntyneBrown/tutti/tree/e83b92fd05e8845a076bf3abd3ac275365aa8529) under the [MIT License](LICENSE).
