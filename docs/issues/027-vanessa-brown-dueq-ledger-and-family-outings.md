# 027 — Implement Vanessa Brown DueQ Ledger and Family Outings

**Status:** Completed · **Type:** Slice · **Journey:** J05 · **Effort:** 2.5 days · **Depends on:** #017, #026

**Epic:** [015 — Life Stack domains and Wife and Kids family workspaces](015-epic-life-stack-and-family.md)

## Goal

Rebuild the **Vanessa Brown** workspace (`/life-stack/wife-and-kids/vanessa-brown`) to match the new Magic Patterns **Vanessa Brown** screen (`doitKYVn9TiqPNZ5ZMABsW`): replace the generic highlights/priorities layout with the **Due to Q (DueQ)** running-balance ledger (50/50 bills, 100% loans, payments, recurring auto-debit lesson rules with 3+1 free promo months, filter tabs, expandable details, and 5-row pagination) and the **Family outings (Oggio)** section (`Today`, `7 days`, and `Search` tabs with expandable venue/fit details, external listing links, and persisted save toggles), and display Vanessa's live Due to Q balance on her card in **Wife and Kids**.

## Dependencies

- [017 — Wife and Kids nested family member workspaces](017-wife-and-kids-family-member-workspaces.md)
- [026 — Remove dedicated agent and chat UI from Life Stack](026-remove-dedicated-agent-chat-from-life-stack.md)

## Requirements

- [L2-020](../specs/L2.md#l2-020-nested-family-members-navigation-under-wife-and-kids) — Nested Family Members Navigation under Wife and Kids (Vanessa Brown card displays live Due to Q `Balance`)
- [L2-021](../specs/L2.md#l2-021-individual-family-member-workspace) — Individual Family Member Workspace (Vanessa Brown renders DueQ Ledger + Family Outings only; Olivia & Makayla retain highlights/priorities)
- [L2-044](../specs/L2.md#l2-044-vanessa-brown-due-to-q-running-balance-ledger-and-recurring-auto-debits) — Vanessa Brown Due to Q Running-Balance Ledger and Recurring Auto-Debits
- [L2-045](../specs/L2.md#l2-045-vanessa-brown-family-outings-oggio-picks-forecast-and-search) — Vanessa Brown Family Outings (Oggio) Picks, Forecast, and Search
- [L2-041](../specs/L2.md#l2-041-net-aspnet-core-web-api-backend-for-workspace-state) — .NET ASP.NET Core Web API Backend for Workspace State (durable SQLite persistence + idempotent upgrade seeding for Vanessa ledger, recurring rules, and saved outings)
- [L2-038](../specs/L2.md#l2-038-wcag-22-aa-accessibility-in-light-and-dark-themes) — WCAG 2.2 AA Accessibility in Light and Dark Themes

## Design

- **Magic Patterns:** [Vanessa Brown Screen](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=doitKYVn9TiqPNZ5ZMABsW) · [Tutti HQ Dashboard](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=mnzP8htErNoFPXX9Kikn6J) · [Design index](../designs.md) · [User journeys](../journeys.md)
- **Detailed design:** [Manage family member workspaces](../detailed-designs/life-stack/manage-family-member-workspaces/README.md) · [API contract](../detailed-designs/api-contract.md)
- **HTML mocks:** [Vanessa Brown default](../mocks/pages/family-member/default.html) · [Wife and Kids default](../mocks/pages/wife-and-kids/default.html)
- **Shared `@tutti/ui` primitives:** `TuttiBreadcrumbComponent`, `TuttiMemberAvatarComponent`, `TuttiIconComponent` (adds `arrow-down`, `arrow-up-right`, `receipt`, `repeat`, `bookmark`, `bookmark-filled`, `external-link`, `chevron-left`), `TuttiOggioMarkComponent`, `TuttiPaginationComponent`, `TuttiStateFrameComponent`, `TuttiToastService`.
- **UI restraint:** [AGENTS.md](../../AGENTS.md) — Vanessa Brown renders strictly Header + DueQ Ledger + Family Outings inside a centered `max-w-3xl` stage with zero redundant helper copy, zero `Next up` / `Next milestone` / `Active priorities` clutter, and zero inline `<svg>` outside `@tutti/ui`.

## Acceptance tests (ATDD)

Write these first as failing tests tagged `// Traces to: L2-XXX` (xUnit for the API, Vitest for `@tutti/ui` & `tutti-hq-app`, Playwright for E2E & WCAG 2.2 AA).

- [x] Given a clean or upgraded SQLite database, when `GET /api/workspace` or `GET /api/vanessa` is called, then the backend returns the seeded 13 chronological DueQ ledger entries (`$528.00` running balance), 4 recurring auto-debit lesson rules (with Swimming's 3+1 Jan free month and Volleyball's 2/3 promo), 2 today picks, 6-day forecast, 6 browse outings, and saved outing IDs (`L2-041`, `L2-044`, `L2-045`).
- [x] Given Vanessa's workspace, when adding a 50/50 bill (`$84.00`), lending `$100.00` (100%), recording a payment (`$150.00`), toggling settled, deleting an entry, logging a recurring rule debit (including `$0.00` free promo month), or toggling a rule's free month, then the `.NET` API validates, persists to SQLite, records audit events, recomputes the running balance, and updates the Wife and Kids Vanessa card `Balance` immediately (`L2-020`, `L2-044`).
- [x] Given Vanessa's workspace renders, then it displays ONLY Breadcrumb + Header (`VB` · `Vanessa Brown` · `Wife`), DueQ Ledger (with 5-per-page pagination, filter tabs `All`/`50/50 bills`/`Lent (1)`/`Payments (3)`/`Auto-debits (4)`, expandable split bars), and Family outings (`Today`/`7 days`/`Search` tabs, live search + `Free only` filter, expandable venue/why-it-fits + persisted `Save`/`Saved` toggle + external `Listing` link), with zero `Active priorities` or `Next milestone` cards (`L2-021`, `L2-044`, `L2-045`).
- [x] Given Olivia Brown and Makayla Brown workspaces render, then they retain their existing 2-card summary strip and `Active priorities` checklist without regression (`L2-021`).
- [x] Given Paper Light and Night Dark themes across XS/SM/MD/LG/XL viewports, then `/life-stack/wife-and-kids/vanessa-brown` and `/life-stack/wife-and-kids` have zero horizontal overflow, zero inline `<svg>` in `tutti-hq-app`, and zero `axe-core` WCAG 2.2 AA violations (`L2-030`, `L2-038`, `L2-042`).

## Definition of done

Mark steps that do not apply as `N/A — <reason>`.

- [x] 1. L1/L2 requirements added or updated
- [x] 2. `docs/journeys.md` updated at start (target journey `J05` and current estimate)
- [x] 3. Magic Patterns design confirmed (UI)
- [x] 4. HTML mocks match the design (UI)
- [x] 5. Shared Angular components library updated (UI, single source of truth)
- [x] 6. Detailed design or notes updated
- [x] 7. Automated tests written and passing
- [x] 8. `docs/journeys.md` updated on completion (verified `Completion %` and updated `Estimate (days)`), requirement and issue statuses updated, pushed to `main`

## Notes

- **User request:** `implement https://tutti-hq.local/life-stack/wife-and-kids/vanessa-brown based on the new designs in magic patterns`
- **Magic Patterns source files verified (`o23nt8cjBzPcRRCSzVuSa8`):**
  - `doitKYVn9TiqPNZ5ZMABsW/index.tsx` ("Vanessa Brown" screen)
  - `shared/DueQLedger.tsx`
  - `shared/OggioOutingsSection.tsx`
  - `shared/vanessaData.ts`
  - `tSpvsD7TMReURBYatEkqwU/components/LifeStackView.tsx` (Wife and Kids Vanessa card shows `Balance` `$528.00` instead of highlight/open count)
- **Database upgrade safety:** Existing local SQLite databases (`tutti-hq.db`) are already created; `WorkspaceBootstrapService` must execute idempotent `CREATE TABLE IF NOT EXISTS` statements for the new Vanessa tables and seed them when empty so local redeploy works seamlessly without wiping user data.
