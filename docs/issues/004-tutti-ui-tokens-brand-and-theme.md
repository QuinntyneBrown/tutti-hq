# 004 — @tutti/ui tokens, brand vectors, theme service and core primitives

**Status:** Completed · **Type:** Slice · **Journey:** J01 · **Effort:** 3 days · **Depends on:** #002

**Epic:** [001 — Workspace foundation and shell](001-epic-workspace-foundation-and-shell.md)

## Goal

Implement the Tutti HQ design system foundations and core reusable UI primitives once inside `projects/tutti-ui` (`@tutti/ui`)—Paper Light & Night Dark tokens, all five brand SVG components, theme persistence service, and foundational action, input, container, and feedback components—so every downstream screen composes `@tutti/ui` with zero duplication.

## Dependencies

- [002 — Scaffold .NET solution and Angular workspace with @tutti/ui library](002-scaffold-dotnet-and-angular-workspaces.md)

## Requirements

- [L2-001](../specs/L2.md#l2-001-brand-mark-wordmark-lockups-and-app-icons) — Brand Mark, Wordmark, Lockups, and App Icons
- [L2-002](../specs/L2.md#l2-002-light-and-dark-workspace-theme-tokens-and-typography) — Light and Dark Workspace Theme Tokens and Typography
- [L2-003](../specs/L2.md#l2-003-ui-and-design-restraint-compliance) — UI and Design Restraint Compliance
- [L2-038](../specs/L2.md#l2-038-wcag-22-aa-accessibility-in-light-and-dark-themes) — WCAG 2.2 AA Accessibility in Light and Dark Themes
- [L2-042](../specs/L2.md#l2-042-angular-multi-project-workspace-and-dedicated-shared-components-library) — Angular Multi-Project Workspace and Dedicated Shared Components Library

## Design

- **Magic Patterns:** [Logo and Wordmark](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=qmF3TSe6ANLmj6TbMK9uE9) · [Logo Sheet](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=jTyT3eWCVKLvZVqLR8yJmF) · [Design index](../designs.md) · [User journeys](../journeys.md)
- **Detailed design:** [Render workspace shell](../detailed-designs/workspace-shell/render-workspace-shell/README.md)
- **Design system tokens & CSS:** [tokens.css](../design-system/tokens/tokens.css) · [tokens.json](../design-system/tokens/tokens.json) · [components.css](../design-system/assets/components.css) — Paper Light (`#F6F3EE`, `#FFFFFF`, `#EFEAE2`, `#16151A`, `#6F6A62`, `#E5E0D8`), Night Dark (`#0E0D12`, `#17161E`, `#211F2A`, `#2A2835`, `#F6F3EE`), Signal (`#E8432A`), Forest (`#1E7A56`), Amber (`#B97214`), `Plus Jakarta Sans`, `JetBrains Mono`
- **Foundations:** [Color](../design-system/foundations/color.html) · [Typography](../design-system/foundations/typography.html) · [Spacing](../design-system/foundations/spacing.html) · [Layout](../design-system/foundations/layout.html) · [Elevation](../design-system/foundations/elevation.html) · [Shape](../design-system/foundations/shape.html) · [Motion](../design-system/foundations/motion.html) · [Iconography](../design-system/foundations/iconography.html) · [Theming](../design-system/foundations/theming.html) · [Content](../design-system/foundations/content.html)
- **Library components built in `@tutti/ui`:**
  - Brand: [Brand mark](../design-system/components/brand-mark.html) (`TuttiHqMarkComponent`, `TuttiHqWordmarkComponent`, `TuttiHqLockupComponent`, `TuttiHqStackedComponent`, `TuttiHqAppIconComponent`)
  - Actions: [Button](../design-system/components/button.html) · [Segmented control](../design-system/components/segmented-control.html) · [Link](../design-system/components/link.html) · [Menu](../design-system/components/menu.html)
  - Inputs & forms: [Text field](../design-system/components/text-field.html) · [Textarea](../design-system/components/textarea.html) · [Select](../design-system/components/select.html) · [Checkbox](../design-system/components/checkbox.html) · [Radio group](../design-system/components/radio-group.html) · [Switch](../design-system/components/switch.html) · [Form field](../design-system/components/form-field.html) · [Form layout](../design-system/components/form-layout.html)
  - Containers & data atoms: [Card](../design-system/components/card.html) · [Dialog](../design-system/components/dialog.html) · [Popover](../design-system/components/popover.html) · [Tooltip](../design-system/components/tooltip.html) · [Divider](../design-system/components/divider.html) · [Layout primitives](../design-system/components/layout-primitives.html) · [Avatar](../design-system/components/avatar.html) · [Badge](../design-system/components/badge.html) · [Chip](../design-system/components/chip.html)
  - Inline feedback: [Alert](../design-system/components/alert.html) · [Inline message](../design-system/components/inline-message.html)
- **Patterns:** [Forms](../design-system/patterns/forms.html) · [Content and tone](../design-system/patterns/content-and-tone.html)
- **UI restraint:** [AGENTS.md](../../AGENTS.md) — every `@tutti/ui` component ships with zero decorative filler text, WCAG 2.2 AA contrast in both Paper and Night, visible `:focus-visible` rings, and quiet secondary actions.

## Acceptance tests (ATDD)

Write these first as failing tests tagged `// Traces to: L2-XXX` (Vitest + Angular TestBed + `axe-core` for `@tutti/ui`).

- [x] Given Paper Light mode, when `TuttiHqLockupComponent` renders, then it exposes `role="img"` and `aria-label="tutti hq"` with ink `#16151A` and Signal `#E8432A` (`L2-001` AC1).
- [x] Given Night Dark mode, when `TuttiHqLockupComponent` renders, then ink strokes use `#F6F3EE` and Signal `#E8432A` (`L2-001` AC2).
- [x] Given `TuttiHqMarkComponent` renders at `16px`, `24px`, `32px`, and `64px` on Paper and Night surfaces, then chamber path, corner pin, and central Signal core all render distinctly (`L2-001` AC3).
- [x] Given the operator selects Night Dark mode, when the app reloads, then `data-theme="dark"` applies before first paint without flashing Paper Light (`L2-002` AC1, AC2).
- [x] Given monospace metadata and numeric metrics render via `@tutti/ui` tokens, then `JetBrains Mono` with `font-variant-numeric: tabular-nums` is applied (`L2-002` AC3).
- [x] Given all core `@tutti/ui` primitives (buttons, inputs, menus, cards, dialogs, popovers, badges, chips, avatars) are audited with `axe-core` in Paper and Night, then zero WCAG 2.2 AA violations or nested interactive controls occur (`L2-038` AC1–AC3, `L2-042` AC3).

## Definition of done

Mark steps that do not apply as `N/A — <reason>`.

- [x] 1. L1/L2 requirements added or updated — N/A (existing `L2-001`, `L2-002`, `L2-003`, `L2-038`, `L2-042` verified unchanged)
- [x] 2. `docs/journeys.md` updated at start (target journey `J01` and current estimate)
- [x] 3. Magic Patterns design confirmed (Logo Sheet and Dashboard tokens)
- [x] 4. HTML mocks match the design (tokens and component CSS parity verified against `docs/design-system/`)
- [x] 5. Shared Angular components library (`projects/tutti-ui`) updated and exported via `@tutti/ui` public API (single source of truth; zero duplication)
- [x] 6. Detailed design or notes updated — N/A (existing design notes cover all tokens and primitives)
- [x] 7. Automated tests written and passing
- [x] 8. `docs/journeys.md` updated on completion (verified `Completion %` and updated `Estimate (days)`), requirement and issue statuses updated, pushed to `main`

## Notes

- **Architecture (non-negotiable):** All CSS tokens and component primitives live in `projects/tutti-ui` (`@tutti/ui`); `projects/tutti-hq-app` imports styles and components exclusively from `@tutti/ui`.
- **Token fidelity:** Consume verified token values from [docs/design-system/tokens/tokens.css](../design-system/tokens/tokens.css) (`144/144` contrast pairs passing) including `--color-agent-tutti: #c7311a`, `--color-border-strong`, and `--color-toast-*-icon`.
- **Scope:** Strictly Magic Patterns (`o23nt8cjBzPcRRCSzVuSa8`); zero sign-in/login/auth; deterministic simulated agents only.
- **Living journeys:** Update [journeys.md](../journeys.md) `Completion %` and `Estimate (days)` on every change.
