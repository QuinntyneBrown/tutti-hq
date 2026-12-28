# 045 — Videos v2 chapters playback and full E2E verification

**Status:** Completed · **Type:** Slice · **Journey:** J13 · **Effort:** 1 day · **Depends on:** #034, #035, #036, #037, #038, #039, #040, #041, #042, #043, #044

**Epic:** [031 — Complete Magic Patterns v2 Application Parity](031-epic-magic-patterns-v2-parity.md)

## Goal

Upgrade `/videos` with domain filter tabs (`All`, `Consulting`, `Photography`, `Briefings`), canonical 4 videos with format pills and chapters, `TuttiVideoCardComponent` inline playback with progress bar and clickable chapter seek (`POST /api/videos/{id}/chapters/{chapterId}/seek`), promote completed endpoints in `api-contract.md`, and run the full 17-route Playwright E2E + WCAG 2.2 AA audit to reach 100% completion across all 20 journeys.

## Dependencies

- [034 — Wife and Kids Shared Family Week and Olivia/Makayla trackers](034-wife-and-kids-shared-week-and-kids-trackers.md)
- [035 — Photography bespoke shoot pipeline workspace](035-photography-bespoke-workspace.md)
- [036 — Software Consulting bespoke workspace](036-software-consulting-bespoke-workspace.md)
- [037 — Health bespoke workouts and checkups workspace](037-health-bespoke-workspace.md)
- [038 — Nutrition bespoke macros and hydration workspace](038-nutrition-bespoke-workspace.md)
- [039 — Shopping bespoke checklist workspace with Clear bought Undo](039-shopping-bespoke-workspace.md)
- [040 — Finance and Saving bespoke workspace](040-finance-and-saving-bespoke-workspace.md)
- [041 — Simulated agent chat v2 with starters and turn disclosure](041-simulated-chat-v2-starters-and-turn-disclosure.md)
- [042 — Specialist agents v2 hairline roster, modal, and custom delete](042-specialist-agents-v2-hairline-roster-and-modal.md)
- [043 — Settings v2 Appearance radiogroup and four trusted folders](043-settings-v2-appearance-radiogroup-and-folders.md)
- [044 — Documents v2 inline reader and Undo delete](044-documents-v2-inline-reader-and-undo-delete.md)

## Requirements

- [L2-028](../specs/L2.md#l2-028-videos-gallery-listing-and-playback-initiation) — Videos Gallery Listing and Playback Initiation
- [L2-030](../specs/L2.md#l2-030-viewport-adaptation-across-xs-sm-md-lg-and-xl-breakpoints) — Viewport Adaptation Across XS, SM, MD, LG, and XL Breakpoints
- [L2-038](../specs/L2.md#l2-038-wcag-22-aa-accessibility-in-light-and-dark-themes) — WCAG 2.2 AA Accessibility in Light and Dark Themes

## Design

- [User journeys](../journeys.md)
- [Browse videos gallery](../detailed-designs/workspace-media/browse-videos-gallery/README.md)
- [API contract](../detailed-designs/api-contract.md)
- [Videos mock](../mocks/pages/videos/default.html) · [Playing mock](../mocks/pages/videos/playing.html)

## Definition of done

- [x] 1. L1/L2 requirements added or updated
- [x] 2. `docs/journeys.md` updated at start (target journey and current estimate)
- [x] 3. Magic Patterns design confirmed (UI)
- [x] 4. HTML mocks match the design (UI)
- [x] 5. Shared Angular components library updated (UI, single source of truth)
- [x] 6. Detailed design or notes updated
- [x] 7. Automated tests written and passing
- [x] 8. `docs/journeys.md` updated on completion (verified `Completion %` and updated `Estimate (days)`), requirement and issue statuses updated, pushed to `main`

## Notes

- Final acceptance slice closing Epic #031 with all 20 journeys (`J01`–`J20`) at `100%` / `0` developer-days.
