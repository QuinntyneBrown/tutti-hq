# 002 — Scaffold .NET solution and Angular workspace with @tutti/ui library

**Status:** Completed · **Type:** Slice · **Journey:** J01 · **Effort:** 1.5 days · **Depends on:** None

**Epic:** [001 — Workspace foundation and shell](001-epic-workspace-foundation-and-shell.md)

## Goal

Establish a buildable, testable multi-project foundation: a `.NET` ASP.NET Core Web API solution (`backend/`) and an Angular multi-project workspace (`frontend/`) containing the dedicated shared components library (`projects/tutti-ui`, imported as `@tutti/ui`) and main application (`projects/tutti-hq-app`), with unified build and test scripts and zero authentication boilerplate.

## Dependencies

- None

## Requirements

- [L2-041](../specs/L2.md#l2-041-net-aspnet-core-web-api-backend-for-workspace-state) — .NET ASP.NET Core Web API Backend for Workspace State
- [L2-042](../specs/L2.md#l2-042-angular-multi-project-workspace-and-dedicated-shared-components-library) — Angular Multi-Project Workspace and Dedicated Shared Components Library
- [L2-043](../specs/L2.md#l2-043-strict-magic-patterns-mvp-scope-and-direct-operator-entry) — Strict Magic Patterns MVP Scope and Direct Operator Entry
- [L2-039](../specs/L2.md#l2-039-operational-observability-and-audit-logging) — Operational Observability and Audit Logging (`/healthz`)

## Design

- **Magic Patterns:** [Tutti HQ Dashboard](https://www.magicpatterns.com/os/o23nt8cjBzPcRRCSzVuSa8?file=mnzP8htErNoFPXX9Kikn6J) · [Design index](../designs.md) · [User journeys](../journeys.md)
- **Detailed design:** [Detailed designs overview](../detailed-designs/README.md) · [Render workspace shell](../detailed-designs/workspace-shell/render-workspace-shell/README.md)
- **Design system:** [Design system index](../design-system/index.html) · [tokens.css](../design-system/tokens/tokens.css) · [tokens.json](../design-system/tokens/tokens.json)
- **UI restraint:** [AGENTS.md](../../AGENTS.md) — scaffold strictly the 7 Magic Patterns routes with zero auth/marketing/admin boilerplate.

## Acceptance tests (ATDD)

Write these first as failing tests tagged `// Traces to: L2-XXX` (xUnit for the API, Vitest for `@tutti/ui` / Angular, Playwright for end-to-end).

- [x] Given `frontend/angular.json`, when projects are enumerated, then a `library` project (`tutti-ui`) and an `application` project (`tutti-hq-app`) exist (`L2-042` AC1).
- [x] Given a clean checkout, when `npm run build` runs, then `@tutti/ui` builds before `tutti-hq-app` with zero errors and `tutti-hq-app` resolves `@tutti/ui` via its library entry point (`L2-042` AC2).
- [x] Given the `.NET` API starts, when `GET /healthz` is called without credentials or cookies, then HTTP `200 OK` returns within `<= 200ms` with zero secrets (`L2-041` AC3, `L2-039` AC3).
- [x] Given the Angular router and `.NET` API route table, when enumerated, then zero `/login`, `/signin`, `/sign-in`, `/register`, `/signup`, `/forgot-password`, or `/auth/*` routes or auth guards exist (`L2-043` AC2).

## Definition of done

Mark steps that do not apply as `N/A — <reason>`.

- [x] 1. L1/L2 requirements added or updated
- [x] 2. `docs/journeys.md` updated at start (target journey `J01` and current estimate)
- [x] 3. Magic Patterns design confirmed (UI)
- [x] 4. HTML mocks match the design (UI)
- [x] 5. Shared Angular components library (`projects/tutti-ui`) scaffolded and wired as single source of truth
- [x] 6. Detailed design or notes updated
- [x] 7. Automated tests written and passing (xUnit, Angular/Vitest, and existing `issues-viewer` test suite)
- [x] 8. `docs/journeys.md` updated on completion (verified `Completion %` and updated `Estimate (days)`), requirement and issue statuses updated, pushed to `main`

## Notes

- **Architecture (non-negotiable):** `.NET` ASP.NET Core Web API backend (`backend/`: `TuttiHq.Api`, `TuttiHq.Application`, `TuttiHq.Domain`, `TuttiHq.Infrastructure`, `tests/TuttiHq.Api.Tests`) + Angular multi-project workspace (`frontend/`: `projects/tutti-ui` library + `projects/tutti-hq-app` app).
- **Single source of truth:** Configure TypeScript path mapping `@tutti/ui` -> `projects/tutti-ui/src/public-api.ts` (and built `dist/tutti-ui`) plus an architectural lint/test check preventing component duplication in `tutti-hq-app`.
- **Scope:** Strictly Magic Patterns (`o23nt8cjBzPcRRCSzVuSa8`); zero sign-in/login/auth; deterministic simulated agents only.
- **Root scripts:** Add `build`, `test`, `test:api`, `test:ui`, `test:e2e`, and `start` to root `package.json` while keeping `node --test tools/issues-viewer/issues-viewer.test.mjs` in `npm test`.
- **Living journeys:** Update [journeys.md](../journeys.md) `Completion %` and `Estimate (days)` on every change.
