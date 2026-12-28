# 015 — Life Stack domains and Wife and Kids family workspaces

**Status:** Completed · **Type:** Epic · **Journey:** J04–J05 · **Effort:** 8 days (sum of slices) · **Depends on:** None

## Goal

The operator manages all seven Life Stack domains and dedicated nested family workspaces for Vanessa Brown (Wife — DueQ running-balance ledger, auto-debit lesson rules, and Oggio family outings), Olivia Brown (10), and Makayla Brown (6).

## Slices

- [x] [016 — Life Stack overview, domain detail and interactive priorities](016-life-stack-overview-and-domain-priorities.md) · J04 · 2.5 d
- [x] [017 — Wife and Kids nested family member workspaces](017-wife-and-kids-family-member-workspaces.md) · J05 · 2 d
- [x] [026 — Remove dedicated agent and chat UI from Life Stack](026-remove-dedicated-agent-chat-from-life-stack.md) · J04–J05 · 1 d
- [x] [027 — Implement Vanessa Brown DueQ Ledger and Family Outings](027-vanessa-brown-dueq-ledger-and-family-outings.md) · J05 · 2.5 d

## Notes

- **Architecture (non-negotiable):** `.NET` ASP.NET Core Web API (`backend/`) + Angular multi-project workspace (`frontend/`: `@tutti/ui` library + `tutti-hq-app`).
- **Single source of truth:** All Life Stack and family views compose `Card`, `Breadcrumb`, `Checkbox`, `Avatar`, `Chip`, `Badge`, `List`, `TextField`, `Button`, and `TuttiStateFrameComponent` exclusively from `@tutti/ui`.
- **Strict MVP scope:** Strictly the 7 Magic Patterns Life Stack domains and 3 nested Wife and Kids members (`Vanessa Brown`, `Olivia Brown`, `Makayla Brown`); zero sign-in/auth; deterministic simulated agent prompts only.
- **UI restraint:** Follow [AGENTS.md](../../AGENTS.md) — zero nested interactive controls on quick-jump family chips, non-wrapping single-line rail items and priority due dates, generous whitespace.
- **Living journeys:** Update [journeys.md](../journeys.md) `Completion %` and `Estimate (days)` on every change.
