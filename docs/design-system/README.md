# Tutti HQ design system

Extracted from [docs/mocks](../mocks/README.md) (23 screens, 102 mocks synced with Magic Patterns `o23nt8cjBzPcRRCSzVuSa8`) on **2026-12-28**. Open [index.html](index.html) locally in any browser (press `t` to toggle **Paper Light** and **Night Dark**).

This design system is the single source of truth for the **Tutti HQ** Angular shared components library and `.NET` workspace UI. Strict MVP scope applies: zero sign-in/authentication surfaces and simulated specialist agent interactions.

## Foundations (12)

| Page | Covers |
|---|---|
| [Color](foundations/color.html) | Paper Light & Night Dark palettes, semantic roles, status ramps, agent/family tints, and WCAG contrast pairs. |
| [Typography](foundations/typography.html) | Plus Jakarta Sans & JetBrains Mono families, 9-step size scale, 12 role shorthands, and reading measure. |
| [Spacing](foundations/spacing.html) | 4px-based spacing scale from 0 to 96px, inside-component vs between-section rules, and padding tiers. |
| [Layout](foundations/layout.html) | Breakpoints (576/768/992/1200/1536px), 4/8/12-column grids, gutters, margins, and workspace shell templates. |
| [Elevation](foundations/elevation.html) | Four shadow levels, surface hierarchy across Paper Light and Night Dark, and the 9-layer z-order scale. |
| [Shape](foundations/shape.html) | Five-step border-radius scale plus full pills and hairline/thick border widths. |
| [Motion](foundations/motion.html) | Durations, easing curves, interactive transition demos, choreography, and prefers-reduced-motion rules. |
| [Iconography](foundations/iconography.html) | 24px viewBox stroke icons (1.9px round stroke, currentColor), sizing tokens, labelling, and full Tutti HQ icon sheet. |
| [Theming](foundations/theming.html) | Paper Light and Night Dark switching via data-theme and prefers-color-scheme, token tiers, and DTCG tokens.json. |
| [Responsive](foundations/responsive.html) | Mobile-first rules from 360px to 1536px, per-component responsive behaviours, touch targets, and testing matrix. |
| [Accessibility](foundations/accessibility.html) | WCAG 2.2 AA commitments across Perceivable, Operable, Understandable, and Robust criteria plus audit procedure. |
| [Content](foundations/content.html) | Calm operational voice, AGENTS.md UI restraint rules, sentence case, numbers/dates, error formulas, and microcopy. |

## Components (44)

| Component | Category | Covers |
|---|---|---|
| [Button](components/button.html) | Actions | Primary, secondary, ink, ghost, link, danger, icon-only, and FAB action triggers. |
| [Segmented control](components/segmented-control.html) | Actions | Dashboard switcher strip, Live/Edit mode toggle, and segmented button groups. |
| [Link](components/link.html) | Actions | Inline prose links, standalone icon links, and external links with clear accessible names. |
| [Menu](components/menu.html) | Actions | Quiet overflow menus for dashboards and cards plus the circular Signal FAB template menu. |
| [Text field](components/text-field.html) | Inputs | Single-line inputs, Ask Tutti Bot prompt bar, search with icon, and monospace folder paths. |
| [Textarea](components/textarea.html) | Inputs | Multi-line Chat composer textarea and card note editor with optional character counter. |
| [Select](components/select.html) | Inputs | Native select controls for forms and the quiet agent switcher in the Chat header. |
| [Checkbox](components/checkbox.html) | Inputs | Standard checkboxes and Life Stack active priority checklist items. |
| [Radio group](components/radio-group.html) | Inputs | Vertical, horizontal, and card-style single-choice option groups. |
| [Switch](components/switch.html) | Inputs | Immediate on/off workspace preference toggles using role="switch". |
| [File upload](components/file-upload.html) | Inputs | File picker button, removable file/folder context chips, and full-canvas drag-and-drop overlay. |
| [Form field](components/form-field.html) | Inputs | Label, input slot, helper text, counter, and inline error layout primitive. |
| [Form layout](components/form-layout.html) | Inputs | Single-column, two-column, inline form-row, action bar, and validation error summary. |
| [Top bar](components/top-bar.html) | Navigation | Sticky 56px application header with mobile drawer button, TuttiHqLockup, theme toggle, and QB avatar. |
| [Sidebar navigation](components/sidebar-navigation.html) | Navigation | 256px persistent rail and mobile drawer with collapsible Life Stack, Wife and Kids tree, and Recents. |
| [Tabs](components/tabs.html) | Navigation | Underline, pill, and named dashboard tablists with keyboard arrow navigation. |
| [Breadcrumb](components/breadcrumb.html) | Navigation | Hierarchical location trail for Life Stack domains and Wife and Kids family workspaces. |
| [Pagination](components/pagination.html) | Navigation | Numbered and prev/next pagination controls for multi-page datasets. |
| [Skip link](components/skip-link.html) | Navigation | Keyboard-first bypass link jumping straight to the #main landmark. |
| [Chat composer](components/chat-composer.html) | Inputs | Operator/specialist bubbles, turn disclosure, quick starters, and bordered working-folder composer. |
| [Stat / KPI hero](components/stat-hero.html) | Data display | Monospace hero metrics, compact weekly rhythm cards, and metric-first Life Stack domain cards. |
| [Disclosure list](components/disclosure-list.html) | Data display | Filterable, paginated hairline rows with progressive disclosure, 50/50 split bars, checks, and rosters. |
| [Video card](components/video-card.html) | Data display | 16:9 dark media stages with format pills, Signal play/pause, playback progress bars, and chapters. |
| [Card](components/card.html) | Containers | Operational dashboard cards (Live/Edit drag & resize), Life Stack domain cards, family cards, and video cards. |
| [Dialog](components/dialog.html) | Containers | Modal dialogs for dashboard/card actions, folder picker, new specialist agent, and destructive confirmations. |
| [Popover](components/popover.html) | Containers | Contextual floating surfaces for FAB card templates and local filesystem folder selection. |
| [Tooltip](components/tooltip.html) | Containers | Short supplementary labels and keyboard shortcut hints on hover and focus. |
| [Divider](components/divider.html) | Containers | Horizontal, vertical, and labelled separators between content groups. |
| [Layout primitives](components/layout-primitives.html) | Containers | Container, 12-column dashboard grid, responsive card grids, stack, and cluster. |
| [Table](components/table.html) | Data display | Structured tables with sortable columns, row selection, dense mode, and responsive scroll wrapper. |
| [List](components/list.html) | Data display | Documents rows, scheduled work rows, meetings, approvals, and interactive priority rows. |
| [Description list](components/description-list.html) | Data display | Horizontal and vertical key-value summaries for workspace metadata and milestones. |
| [Avatar](components/avatar.html) | Data display | Operator QB avatar, 8 specialist agent tiles, family member badges, and avatar groups. |
| [Badge](components/badge.html) | Data display | Status pills (Active, In meeting, Ready, Warning, Danger), capability tags, and media status badges. |
| [Chip](components/chip.html) | Data display | Domain filter chips, family quick-jump chips, and removable file/folder context chips. |
| [Brand mark](components/brand-mark.html) | Data display | TuttiHqMark, TuttiHqWordmark, TuttiHqLockup, TuttiHqStacked, and TuttiHqAppIcon vector assets. |
| [Toast](components/toast.html) | Feedback | Bottom-center inverse workspace notifications across info, success, warning, danger, and stacked states. |
| [Alert](components/alert.html) | Feedback | Inline contextual alerts and validation error summaries in four semantic tones. |
| [Inline message](components/inline-message.html) | Feedback | Field hints, validation error messages, and inline save confirmations. |
| [Progress bar](components/progress-bar.html) | Feedback | Determinate and indeterminate progress tracks for file uploads and agent runs. |
| [Spinner](components/spinner.html) | Feedback | Lightweight circular status indicators for busy buttons and inline async operations. |
| [Skeleton](components/skeleton.html) | Feedback | Shimmering structural placeholders mirroring cards, titles, lines, and avatar blocks while loading. |
| [Empty state](components/empty-state.html) | Feedback | First-run, filtered no-results, and compact recovery empty states. |
| [Error page](components/error-page.html) | Feedback | Full-stage recovery views for 404, 403, 500, and offline failures inside the Tutti HQ shell. |

## Patterns (8)

| Pattern | Covers |
|---|---|
| [Forms](patterns/forms.html) | Layout, label placement, on-blur validation, error summaries, busy submits, and destructive confirmations. |
| [Feedback and loading](patterns/feedback-and-loading.html) | Choosing between inline messages, toasts, alerts, skeletons, spinners, and optimistic undo. |
| [Empty and error states](patterns/empty-and-error-states.html) | First-run vs filtered no-results vs error recovery copy formulas and primary actions. |
| [Navigation and page structure](patterns/navigation-and-page-structure.html) | Persistent shell, 256px rail, nested Life Stack family hierarchy, breadcrumbs, and mobile drawer. |
| [Dialogs and overlays](patterns/dialogs-and-overlays.html) | Choosing modal dialog vs popover vs overflow menu vs inline editing, plus mobile bottom sheets. |
| [Data tables and lists](patterns/data-tables-and-lists.html) | Density, search filtering, domain chip filtering, sorting, selection, and responsive wrapping. |
| [Notifications](patterns/notifications.html) | Bottom-center workspace toasts vs inline alerts, live regions, stacking, and auto-dismiss rules. |
| [Content and tone](patterns/content-and-tone.html) | AGENTS.md UI restraint, calm personal-ops voice, sentence case, action verbs, and microcopy library. |

## Tokens

- [`tokens/tokens.css`](tokens/tokens.css) — three-tier CSS custom properties (primitives, semantic Paper Light & Night Dark themes, responsive layout tokens, `prefers-reduced-motion`, `prefers-contrast`, and `forced-colors`).
- [`tokens/tokens.json`](tokens/tokens.json) — W3C Design Tokens (DTCG) export (315 tokens with Paper Light defaults and Night Dark overrides under `$extensions["com.agent-toolkit"].themes.dark`).
- [`tokens/contrast-pairs.json`](tokens/contrast-pairs.json) — 78 declared foreground/background pairs verified across Paper Light and Night Dark (150 theme-pair checks).
- [`assets/components.css`](assets/components.css) — 100% token-driven product stylesheet consumed directly by both `docs/design-system/` and `docs/mocks/`.

## Drift found in the mocks & resolved during extraction

| Mock / Asset | Issue found in harvest | Resolution in `docs/design-system/` |
|---|---|---|
| `docs/mocks/assets/tokens.css` vs `ui.css` | Breakpoint mismatch: `tokens.css` set `--layout-breakpoint-lg: 64rem` (1024px) while `ui.css` used `62rem` (992px) across 9 rules and `36rem`/`75rem` for card grids. | Aligned semantic breakpoint tokens to Tutti HQ's exact responsive tiers: `36rem` (576px SM), `48rem` (768px MD), `62rem` (992px LG), `75rem` (1200px XL), `96rem` (1536px 2XL). |
| `docs/mocks/assets/tokens.css` (dark theme) | `[data-theme="dark"]` contained raw hex literals (`#121118`, `#b7b1a8`, `#99938a`, `#65605a`, `#8c867e`) instead of primitive aliases. | Promoted all dark neutral values into `--palette-warm-*` primitives so semantic tokens strictly alias primitives and DTCG export emits clean aliases. |
| `docs/mocks/assets/ui.css` (video cards) | Raw colour literals `rgba(14, 13, 18, 0.8)` and `rgba(255, 255, 255, 0.16)` and direct `--palette-*` references in `.hq-video-thumb`, `.hq-video-dur`, `.hq-video-status`. | Added semantic `--color-bg-media`, `--color-bg-media-scrim`, `--color-bg-media-pill`, `--color-fg-on-media`, and `--color-fg-on-solid` tokens; zero raw colours in `components.css`. |
| `docs/mocks/assets/ui.css` (toasts in dark theme) | Toast icons used `--palette-*-300` pastel shades directly, lowering contrast on Paper Light inverse toasts in Night Dark. | Added theme-aware `--color-toast-{info,success,warning,danger}-icon` tokens (light tints on dark toasts in Paper Light; deep 700 tints on light toasts in Night Dark, all ≥ 6.5:1). |
| `docs/mocks/assets/tokens.css` (Tutti Bot avatar) | `--palette-agent-tutti: #e8432a` placed white icon/text on raw Signal (3.99:1, below 4.5:1 AA normal text). | Tuned `--palette-agent-tutti` to `#c7311a` (5.41:1 AA) and exposed semantic `--color-agent-*` and `--color-member-*` tokens. |
| `docs/mocks/assets/ui.css` (secondary buttons) | `.btn` default border used decorative `--color-border-default` (< 3:1 against surface). | Upgraded `.btn` border token to `--color-border-strong` (5.51:1 light / 4.97:1 dark, WCAG 1.4.11). |
| `docs/mocks/assets/ui.css` (typography & spacing) | Three 11px (`0.6875rem`) labels (`.hq-rail__member-meta`, `.hq-member-chip__age`, `.hq-agent-badge-sm`), off-grid `1.625rem` rail member height, `0.275rem` checkmark, `0.375rem` dot, `0.95rem`/`1.125rem` icons, and `1.25rem` (20px) chat chip close buttons. | Snapped all text ≥ `--font-size-xs` (12px), rail member height to `1.75rem` (28px), icons to `--icon-size-{sm,md,lg}` (16/20/24px), dots to `--space-2` (8px), and chip dismiss targets to `--target-min` (24px, WCAG 2.5.8). |
| `docs/mocks/assets/ui.css` (z-index & motion) | Raw `z-index: 1` / `2` on `.hq-domain-card__link::after` / `.hq-member-chips` and raw `0.8s` / `1.4s` animation durations. | Replaced with `var(--z-raised)` / `calc(var(--z-raised) + 1)` and semantic `--duration-spin` (800ms) / `--duration-shimmer` (1400ms). |
| `docs/mocks/pages/*` (close the loop) | Mocks originally linked local `docs/mocks/assets/tokens.css` and `ui.css`. | Repointed all 69 mocks and `docs/mocks/index.html` to consume `docs/design-system/tokens/tokens.css` and `docs/design-system/assets/components.css` directly. |

| `docs/mocks/assets/ui.css` (DueQ loan icon & video progress) | Raw color literals `#f49b8d` and `rgba(255, 255, 255, 0.22)` plus direct `--palette-*` references in `.hq-video-play`, `.hq-shop-check`, and `.toast .btn--ghost`. | Promoted `--palette-member-vanessa-light`, `--palette-media-track`, and semantic `--color-loan-fg`, `--color-bg-media-track`, `--color-toast-action`, and `--color-toast-action-hover`; verified all 3 new pairs in `contrast-pairs.json` (150/150). |
| `docs/mocks/assets/ui.css` (v2 typography, radii & z-index) | Off-grid `0.6875rem` (11px) metadata/pills, `1.375rem` compact hero title, `2.625rem` desktop KPI size, and raw z-indexes `0`/`1`/`2` on `.hq-domain-card-v2`. | Snapped typography to `--font-size-xs`, `--font-size-2xl`, and on-grid `2.5rem`; replaced raw z-indexes with `--z-base` / `--z-raised`; fixed `.hq-dueq-split-bar` class in `vanessa-drawer.html` and resynced `docs/mocks/assets/tokens.css`. |

## Changelog

| Date | Change |
|---|---|
| 2026-12-28 | Initial extraction from the 69 synced mocks. |
| 2026-12-28 | `tokens/tokens.css`: every `:root` block now also matches `[data-theme="light"]`, so nested Paper Light previews ("Both themes" panels, light token-table swatches, light-only contrast pairs) resolve Paper values while the page is in Night Dark. Before this, they inherited Night values and `foundations/color.html` showed two false live-contrast failures (`--color-fg-on-solid` on `--color-success-solid` / `--color-warning-solid`, 1.77:1 / 1.69:1) in Night Dark. No token values changed; `tokens.json` is identical. |
| 2026-12-28 | `assets/ds.css`: `.ds-card span` narrowed to `.ds-card > span` so index preview buttons (`Chat`, `Approve`) keep their own label colours instead of the muted caption colour. |

| 2026-12-28 | Re-extracted from all 23 screens / 102 mocks (18 redesigned Magic Patterns screens): added 4 new component pages (`stat-hero`, `disclosure-list`, `video-card`, `chat-composer`) for 44 components / 65 pages total, added semantic `--color-loan-fg`, `--color-bg-media-track`, `--color-toast-action`, and `--color-toast-action-hover` tokens (315 DTCG tokens, 150/150 WCAG 2.2 AA contrast pairs), eliminated all raw colour literals in `assets/components.css`, and synced `tokens.css` & `components.css` across `docs/design-system/`, `frontend/projects/tutti-ui/styles/`, and `docs/mocks/assets/`. |

## Verification

- `python3 .agents/skills/extracting-design-systems/scripts/check_contrast.py docs/design-system/tokens/tokens.css` — **150 passed, 0 failed, 0 unresolved** across Paper Light and Night Dark.
- `python3 .agents/skills/extracting-design-systems/scripts/tokens_to_json.py docs/design-system/tokens/tokens.css` — exported **315 DTCG tokens** to `tokens/tokens.json`.
- `python3 .agents/skills/extracting-design-systems/scripts/check_design_system.py docs/design-system` — **65 pages (44 components, 8 patterns, 12 foundations + index), 0 errors, 0 warnings**.
- `python3 .agents/skills/writing-html-mocks/scripts/check_mocks.py docs/mocks` — **23 screens, 102 mocks, 0 errors, 0 warnings** after syncing tokens & component CSS.
- Headless Chromium visual, contrast & layout audit across **all 65 design-system pages** at **360×800** and **1280×800** in **Paper Light** and **Night Dark** (260 renders) — **0 horizontal page overflows, 0 JS/console errors, 0 failed live contrast ratios**; screenshots of `index.html`, `foundations/color.html`, and new component pages (`stat-hero.html`, `disclosure-list.html`, `video-card.html`, `chat-composer.html`) visually reviewed in both themes and viewports.
