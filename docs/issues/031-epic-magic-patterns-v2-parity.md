# 031 — Complete Magic Patterns v2 Application Parity

**Status:** In progress · **Type:** Epic · **Journey:** n/a · **Effort:** 17.5 days · **Depends on:** None

## Goal

Deliver 100% implementation parity between the running `.NET` + Angular Tutti HQ application and the canonical 18-screen Magic Patterns v2 design (`o23nt8cjBzPcRRCSzVuSa8`), rebuilt HTML mocks (`#028`), extracted design system (`#029`), and aligned specs/detailed designs (`#030`), keeping all AI interactions deterministic and simulated via `SimulatedAgentEngine`.

## Child slices

- [x] [032 — Add @tutti/ui v2 primitives, dialogs, and Undo toasts](032-tutti-ui-v2-components-dialogs-and-undo-toasts.md)
- [x] [033 — Metric-first Life Stack overview, live KPIs, and domain entries API](033-life-stack-metric-overview-and-entries-api.md)
- [x] [034 — Wife and Kids Shared Family Week and Olivia/Makayla trackers](034-wife-and-kids-shared-week-and-kids-trackers.md)
- [x] [035 — Photography bespoke shoot pipeline workspace](035-photography-bespoke-workspace.md)
- [x] [036 — Software Consulting bespoke workspace](036-software-consulting-bespoke-workspace.md)
- [x] [037 — Health bespoke workouts and checkups workspace](037-health-bespoke-workspace.md)
- [x] [038 — Nutrition bespoke macros and hydration workspace](038-nutrition-bespoke-workspace.md)
- [x] [039 — Shopping bespoke checklist workspace with Clear bought Undo](039-shopping-bespoke-workspace.md)
- [x] [040 — Finance and Saving bespoke workspace](040-finance-and-saving-bespoke-workspace.md)
- [x] [041 — Simulated agent chat v2 with starters and turn disclosure](041-simulated-chat-v2-starters-and-turn-disclosure.md)
- [ ] [042 — Specialist agents v2 hairline roster, modal, and custom delete](042-specialist-agents-v2-hairline-roster-and-modal.md)
- [ ] [043 — Settings v2 Appearance radiogroup and four trusted folders](043-settings-v2-appearance-radiogroup-and-folders.md)
- [ ] [044 — Documents v2 inline reader and Undo delete](044-documents-v2-inline-reader-and-undo-delete.md)
- [ ] [045 — Videos v2 chapters playback and full E2E verification](045-videos-v2-chapters-playback-and-e2e-verification.md)

## Notes

- All AI interactions remain 100% simulated/deterministic in `backend/src/TuttiHq.Api/Application/SimulatedAgentEngine.cs`.
- Keeps `docs/journeys.md` strictly table-only across all 20 journeys (`J01`–`J20`).
- Strict 7-item top-level navigation rail (`L2-043`); `system-ui` dialogs/states/toasts live in `@tutti/ui` and are exercised across all screens.
