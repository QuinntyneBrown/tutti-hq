# 026 — Remove dedicated agent and chat UI from Life Stack

**Status:** Completed · **Type:** Slice · **Journey:** J04–J05 · **Effort:** 1 day · **Depends on:** #016, #017

**Epic:** [015 — Life Stack domains and Wife and Kids family workspaces](015-epic-life-stack-and-family.md)

## Goal

Remove all dedicated-agent displays and in-page agent chat features across the **Life Stack** section (`/life-stack`, all seven domain detail pages under `/life-stack/:areaId`, and all three nested Wife and Kids family member pages under `/life-stack/wife-and-kids/:memberId`), keeping Life Stack focused on domain/member highlights, milestones, and interactive priorities with no `"Chat with <Agent>"` buttons, `"Dedicated agent"` cards, `"Ask <Agent>"` prompt panels, or `"Agent: <Name>"` card footers.

## Dependencies

- [016 — Life Stack overview, domain detail and interactive priorities](016-life-stack-overview-and-domain-priorities.md)
- [017 — Wife and Kids nested family member workspaces](017-wife-and-kids-family-member-workspaces.md)

## Requirements

- [L2-018](../specs/L2.md#l2-018-life-stack-seven-domain-overview-grid) — Life Stack Seven-Domain Overview Grid (remove `Agent: <Name>` metadata from domain overview cards)
- [L2-019](../specs/L2.md#l2-019-life-stack-domain-detail-view-and-interactive-priorities) — Life Stack Domain Detail View and Interactive Priorities (remove `Chat with <Agent>` CTA, `Dedicated agent` summary card, and `Ask <Agent>` quick-prompts panel)
- [L2-021](../specs/L2.md#l2-021-individual-family-member-workspace) — Individual Family Member Workspace (remove `Chat with Clara` CTA, `Dedicated agent` summary card, and `Ask Clara` quick-prompts panel across Vanessa Brown, Olivia Brown, and Makayla Brown)
- [L2-003](../specs/L2.md#l2-003-ui-and-design-restraint-compliance) — UI and Design Restraint Compliance
- [L2-038](../specs/L2.md#l2-038-wcag-22-aa-accessibility-in-light-and-dark-themes) — WCAG 2.2 AA Accessibility in Light and Dark Themes

## Design

- [User journeys](../journeys.md)
- [Design index](../designs.md)
- [Manage Life Stack domains](../detailed-designs/life-stack/manage-life-stack-domains/README.md)
- [Manage family member workspaces](../detailed-designs/life-stack/manage-family-member-workspaces/README.md)
- [Life Stack overview mock](../mocks/pages/life-stack/default.html)
- [Wife and Kids mock](../mocks/pages/wife-and-kids/default.html)
- [Family member mock](../mocks/pages/family-member/default.html)

## Definition of done

Mark steps that do not apply as `N/A — <reason>`.

- [x] 1. L1/L2 requirements added or updated
- [x] 2. `docs/journeys.md` updated at start (target journeys `J04`, `J05` and current estimate)
- [x] 3. Magic Patterns design confirmed (UI)
- [x] 4. HTML mocks match the design (UI)
- [x] 5. Shared Angular components library updated (UI, single source of truth)
- [x] 6. Detailed design or notes updated
- [x] 7. Automated tests written and passing
- [x] 8. `docs/journeys.md` updated on completion (verified `Completion %` and updated `Estimate (days)`), requirement and issue statuses updated, pushed to `main`

## Notes

- **User request:**
  - `remove "Chat with Clara" button on https://tutti-hq.local/life-stack/wife-and-kids/vanessa-brown page. Remove that chat feature from that UI`
  - `No dedicated agent`
  - `no dedicated agent chats on the stuff under life hack` (Life Stack)
- **Target surfaces:**
  1. `frontend/projects/tutti-hq-app/src/app/features/life-stack/life-stack.page.ts` (`/life-stack`) — remove `Agent: <Name>` from domain card footers while keeping live open priority counts, highlights, badges, and Wife and Kids quick-jump chips.
  2. `frontend/projects/tutti-hq-app/src/app/features/life-stack/life-area.page.ts` (`/life-stack/:areaId` — all 7 domains) — remove the header `"Chat with <Agent>"` button, the `"Dedicated agent"` summary card (leaving a clean 2-card summary strip for highlight and next milestone), and the `"Ask <Agent>"` quick-prompts panel (letting `Active priorities` span cleanly full-width).
  3. `frontend/projects/tutti-hq-app/src/app/features/life-stack/family-member.page.ts` (`/life-stack/wife-and-kids/:memberId` — Vanessa Brown, Olivia Brown, Makayla Brown) — remove the header `"Chat with Clara"` button, the `"Dedicated agent"` summary card (2-card summary strip), and the `"Ask Clara"` quick-prompts panel (full-width `Active priorities`).
- **Preserve:** Main `Chat` section (`/chat`) and `Agents` directory (`/agents`) remain unchanged; all Life Stack navigation, breadcrumbs, highlights, milestones, Wife and Kids member cards/chips, and persistent interactive `Active priorities` checklists remain intact.
- **UI restraint:** Follow [AGENTS.md](../../AGENTS.md) — let remaining content breathe cleanly without adding replacement filler widgets or explanatory labels.
- **Living journeys:** Update [journeys.md](../journeys.md) `Completion %` and `Estimate (days)` on every change.
