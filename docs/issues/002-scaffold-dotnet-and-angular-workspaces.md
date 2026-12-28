# 002 — Scaffold .NET solution and Angular workspace with @tutti/ui library

**Status:** Open · **Type:** Slice · **Journey:** J01 · **Effort:** 1.5 days · **Depends on:** None

## Goal

A buildable, testable skeleton: .NET Web API + test project, and an Angular workspace with the `tutti-ui` library and `tutti-hq-app` application wired together, with one-command build and test scripts.

## Dependencies

- None
- Parent epic: [001 — Workspace foundation and shell](001-epic-workspace-foundation-and-shell.md)

## Requirements

- [L2-041](../specs/L2.md#l2-041-net-aspnet-core-web-api-backend-for-workspace-state) — .NET ASP.NET Core Web API Backend for Workspace State
- [L2-042](../specs/L2.md#l2-042-angular-multi-project-workspace-and-dedicated-shared-components-library) — Angular Multi-Project Workspace and Dedicated Shared Components Library
- [L2-043](../specs/L2.md#l2-043-strict-magic-patterns-mvp-scope-and-direct-operator-entry) — Strict Magic Patterns MVP Scope and Direct Operator Entry

## Design

- [Magic Patterns file](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8) · [Design index](../designs.md) · [User journeys](../journeys.md)
- [Render workspace shell design](../detailed-designs/workspace-shell/render-workspace-shell/README.md)
- [Design system index](../design-system/index.html)
- [AGENTS.md UI restraint](../../AGENTS.md)

## Acceptance tests (ATDD)

Write these first as failing tests tagged `// Traces to: L2-XXX` (xUnit for the API, Vitest for `@tutti/ui`, Playwright for end-to-end).

- [ ] Given `angular.json`, when projects are enumerated, then a `library` project `tutti-ui` and an `application` project `tutti-hq-app` exist (L2-042 AC1).
- [ ] Given a clean checkout, when `npm run build` runs, then the library builds before the app with zero errors and the app imports only from `@tutti/ui` (L2-042 AC2).
- [ ] Given the API starts, when `GET /healthz` is called without credentials, then HTTP 200 is returned (L2-041 AC3, L2-039 AC3).
- [ ] Given the router and API route table, when enumerated, then no `/login`, `/signin`, `/register`, `/auth/*` routes exist (L2-043 AC2).

## Definition of done

Mark steps that do not apply as `N/A — <reason>`.

- [ ] 1. L1/L2 requirements added or updated
- [ ] 2. `docs/journeys.md` updated at start (target journey and current estimate)
- [ ] 3. Magic Patterns design confirmed (UI)
- [ ] 4. HTML mocks match the design (UI)
- [ ] 5. Shared Angular components library updated (UI, single source of truth)
- [ ] 6. Detailed design or notes updated
- [ ] 7. Automated tests written and passing
- [ ] 8. `docs/journeys.md` updated on completion (verified `Completion %` and updated `Estimate (days)`), requirement and issue statuses updated, pushed to `main`

## Notes

- **Architecture (non-negotiable):** .NET 10 ASP.NET Core Web API backend (`backend/`, SQLite via EF Core) + Angular multi-project workspace (`frontend/`) with the dedicated shared components library `projects/tutti-ui` (`@tutti/ui`) and the app `projects/tutti-hq-app`.
- **Single source of truth:** every design system primitive from `docs/design-system/` is implemented once in `@tutti/ui` and imported everywhere; never duplicate components, brand SVGs or tokens in feature views.
- **Scope:** only what is in Magic Patterns (`o23nt8cjBzPcRRCSzVuSa8`); no sign-in/login/auth; agent interactions are deterministic simulations from the .NET `SimulatedAgentEngine` (no LLM/provider keys).
- **UI restraint:** follow [AGENTS.md](../../AGENTS.md) — no meta labels, no filler copy, drag handles instead of steppers, quiet `...` menus.
- **Living journeys:** update [journeys.md](../journeys.md) `Completion %` and `Estimate (days)` on every change.

Root `package.json` scripts: `build`, `test`, `test:api`, `test:ui`, `test:e2e`, `start`. Keep the existing issues-viewer test in `npm test`.
