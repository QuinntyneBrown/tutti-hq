# Operate dashboard widgets

## Overview

Each dashboard card in Tutti HQ is an interactive operational widget backed by the `.NET` workspace state store and the deterministic simulated agent engine. Eight widget templates cover daily command: `Ask Tutti Bot`, `Meetings`, `Needs your sign-off` (`Approvals`), `Scheduled work`, `Life Stack pulse`, `Agents`, `Telemetry`, and `Note`.

This feature covers the end-to-end runtime interactions of all eight operational cards: launching simulated `Tutti Bot` or `Atlas` chats from `Ask Tutti Bot` and `Meetings`, preparing meeting agenda briefs, recording `Approve` and `Hold` sign-off decisions with append-only audit logs and an `All clear` empty state, triggering simulated runs and `Pause` / `Resume` toggles on recurring scheduled jobs, navigating directly into Life Stack domains or agent chats, and rendering monospace tabular telemetry metrics.

- **sign-off approval** — paused simulated specialist action (`"Merge PR #418 into main"` by `Atlas`, `"Transfer $4,620 to Q4 tax reserve"` by `Penn`) awaiting explicit operator `Approve` or `Hold` resolution
- **scheduled job** — recurring background task (`Morning standup brief`, `Dependency & security audit`, `NAS photo backup verify`) supporting on-demand simulated execution and pause/resume toggling

## Description

The slice connects eight Angular widget components inside `DashboardCardHost` to operational endpoints on `OperationsController` and `ChatController` in `TuttiHq.Api`.

### Frontend — `projects/tutti-hq-app` and `@tutti/ui`

- **`DashboardCardHost`** — mounts the widget component matching `card.templateType` inside `TuttiCardShellComponent` from `@tutti/ui`.
- **`AskTuttiBotCard`** — single-line prompt input (`placeholder="Ask Tutti Bot…"`) and Signal `Chat` button. Submits custom text or the default briefing prompt (`"Give me my morning briefing across consulting and photography."`) when empty, navigates to `Chat` with `Tutti Bot`, clears the input, and prepends the new conversation to `Recents`.
- **`MeetingsCard`** — displays active sync rooms (`"Morning architecture triage"` with `Atlas` and `Vera` at `12:40`) with Signal live indicator and `Join` button launching a contextualized `Chat` with `Atlas` (`"Joining Morning architecture triage — summarize the retry cap decision."`), plus upcoming rooms (`"Release readiness check"` with `Tutti Bot` and `Milo` at `14:00`) with a `Brief` action invoking `POST /api/meetings/{id}/brief` and showing toast `"Prepared agenda brief"`.
- **`ApprovalsCard`** — renders pending sign-off items with agent badge, metadata badge, title, detail, and `Approve` / `Hold` buttons calling `POST /api/approvals/{id}/decision`. Renders `"All clear"` with a Forest check icon when zero items remain.
- **`ScheduledWorkCard`** — lists recurring jobs with agent, monospace cadence, `Run` button (`POST /api/scheduled-jobs/{id}/run`) transitioning the job into a Forest `"Running"` status badge, and `Pause` / `Resume` toggle (`aria-label="Pause"` / `"Resume"`, `POST /api/scheduled-jobs/{id}/toggle`) applying strikethrough styling to paused job titles.
- **`LifeStackPulseCard`, `AgentsLauncherCard`, `TelemetryCard`, and `NoteCard`** — navigate directly to the clicked Life Stack domain (with no family member pre-selected) or specialist `Chat`, render `Consulting` (`32.5 hrs`), `Photography` (`3 shoots`), and `Savings rate` (`34.2%`) in `JetBrains Mono` with `font-variant-numeric: tabular-nums`, and display editable note copy.
- **`TuttiStatusBadgeComponent`** (`@tutti/ui`) — renders consistent Signal, Forest, Amber, and neutral operational status indicators across widgets.

### Backend — `.NET` ASP.NET Core Web API

- **`OperationsController`** (`TuttiHq.Api`) — exposes `POST /api/meetings/{id}/brief`, `POST /api/approvals/{id}/decision`, `POST /api/scheduled-jobs/{id}/run`, and `POST /api/scheduled-jobs/{id}/toggle`.
- **`OperationalWidgetsService`** (`TuttiHq.Application`) — updates `MeetingItem`, `ApprovalItem`, and `ScheduledJob` entities in `TuttiHqDbContext`, invokes `SimulatedAgentEngine` for deterministic simulated job execution without external network calls, and writes an append-only `AuditEvent` through `AuditLogService` for every approval decision, manual job run, and pause/resume change.
- **`MeetingItem`, `ApprovalItem`, `ScheduledJob`** (`TuttiHq.Domain`) — domain entities tracking meeting brief state, approval status (`Pending`, `Approved`, `Held`), and job execution status (`Idle`, `Running`, `Paused`).

### Failure Handling and ATDD Verification

- When an approval decision or scheduled job toggle returns HTTP `500` or times out, `WorkspaceStore` restores the item into its previous list/state and emits a `danger` toast (`role="alert"`).
- Acceptance tests tagged `// Traces to: L2-015`, `L2-016`, `L2-017`, `L2-039`, and `L2-040` verify default and custom `Ask Tutti Bot` launches, `Meetings` `Join` and `Brief` flows, `Approve`/`Hold` persistence + audit log entries + `All clear` empty state, `Scheduled work` `Run`/`Pause`/`Resume`, `Life Stack pulse` and `Agents` navigation, and tabular monospace `Telemetry` rendering.

## Requirements

The feature realizes the following level-2 (L2) requirements. Each L2 requirement refines a level-1 (L1) requirement, cited by identifier.

| L2 ID | Refines (L1) | Requirement |
|---|---|---|
| `L2-015` | `L1-005` | The `Ask Tutti Bot` card shall submit a custom prompt or the default morning briefing prompt when empty, opening `Chat` with `Tutti Bot`, rendering a deterministic simulated reply, prepending to `Recents`, and clearing the input. |
| `L2-016` | `L1-005` | The `Meetings` card shall launch a contextualized `Atlas` `Chat` on `Join` and record agenda preparation on `Brief`; `Needs your sign-off` shall persist `Approve`/`Hold` decisions with audit logs and display `All clear` with a Forest check icon when empty. |
| `L2-017` | `L1-005` | `Scheduled work` shall support simulated `Run` (`Running` Forest badge) and persistent `Pause`/`Resume` toggles; `Life Stack pulse` and `Agents` tiles shall navigate directly; `Telemetry` shall render tabular monospace metrics; `Note` shall persist freeform notes. |
| `L2-039` | `L1-016` | The `.NET` backend shall write append-only audit log entries containing UTC timestamp, operator `"Quinntyne Brown"`, action type, resource ID, outcome, and correlation ID for sign-off decisions and scheduled job runs or pauses. |
| `L2-040` | `L1-008` | `Ask Tutti Bot`, `Meetings` `Join`, and `Scheduled work` `Run` interactions shall execute through deterministic simulated specialist logic in the `.NET` backend with zero calls to external LLM APIs. |

## Diagrams

### System context

The operator triggers quick chats, meeting joins, sign-off decisions, and simulated scheduled runs inside Tutti HQ with zero external LLM calls.

![C4 system context for operating dashboard widgets](diagrams/c4-context.png)

### Containers

Operational card widgets in the Angular app reuse `@tutti/ui` shells and badges, invoking `TuttiHq.Api` to persist decisions, trigger simulated runs, and append audit records to SQLite.

![C4 container view for operating dashboard widgets](diagrams/c4-container.png)

### Components

`OperationsController` delegates approval decisions, brief preparation, and scheduled runs to `OperationalWidgetsService`, which coordinates `SimulatedAgentEngine`, domain entities, and `AuditLogService`.

![C4 component view for operating dashboard widgets](diagrams/c4-component.png)

### Class structure

`OperationalWidgetsService` mutates `ApprovalItem`, `ScheduledJob`, and `MeetingItem`, delegates simulated execution to `SimulatedAgentEngine`, and records `AuditEvent` entries via `AuditLogService`.

![Class diagram for operating dashboard widgets](diagrams/class-structure.png)

### Behaviour — resolve sign-off approval and run scheduled job

The operator approves a pending sign-off item (`L2-016`, `L2-039`) and triggers an on-demand simulated run on a recurring job (`L2-017`, `L2-040`); both persist state and write append-only audit events.

![Sequence diagram for operating dashboard widgets](diagrams/sequence-operate-widgets.png)
