# Tutti HQ — HTTP API contract (MVP)

Single source of truth for the JSON contract between `projects/tutti-hq-app` (Angular) and `backend/src/TuttiHq.Api` (.NET 10 ASP.NET Core). All JSON is camelCase. No endpoint requires cookies or bearer tokens (`L2-041` AC3) and no `/login`, `/signin`, `/register`, `/auth/*` routes exist (`L2-043`).

## Conventions

- Validation failures → `400` RFC 7807 `ValidationProblemDetails` with field-level `errors` (`{ "name": ["..."] }`) (`L2-032`).
- Trusted-folder / path-traversal denials → `403` `ProblemDetails` with `type` `https://tutti-hq/problems/untrusted-folder` (`L2-033`).
- Missing entities → `404` `ProblemDetails`. Business-rule conflicts (e.g. deleting the last dashboard) → `409`.
- Unhandled failures → `500` `ProblemDetails` `{ title: "An unexpected error occurred.", correlationId }` with no stack trace (`L2-034`).
- Every response carries `X-Correlation-Id` (echoed if the request sent one).
- Text inputs: trimmed; reject control characters other than `\n`, `\r`, `\t`. Limits: dashboard name 1–60, card title 1–80, note body 0–4000, task 1–500, chat message 0–32000 (message must have text or files), agent name 1–40, specialty 1–60, folder path 1–260.
- Display times are strings (`"08:15"`, `"Yesterday"`, `"Just now"`); ordering uses server-side `updatedAt` (ISO-8601 UTC).

## Read

| Method | Path | Response |
| --- | --- | --- |
| GET | `/healthz` | `200 { "status": "Healthy" }` |
| GET | `/api/workspace` | `WorkspaceSnapshot` (below, including `vanessa: VanessaWorkspace`) |
| GET | `/api/vanessa` | `VanessaWorkspace` (ledger entries, recurring rules, Oggio outings, saved outing IDs) |
| GET | `/api/conversations?skip=0&take=50` | `{ items: Conversation[], total }` ordered by `updatedAt` desc (`L2-036`) |
| GET | `/api/documents?q=&skip=0&take=50` | `{ items: Document[], total }` case-insensitive match on title or domain |
| GET | `/api/projects` | `ProjectItem[]` ordered by position, enriched with live issue counts (`L2-050`) |
| GET | `/api/projects/issues?project=&status=&type=&q=&skip=0&take=50` | `AggregateIssuesResponse` across all projects with summary stats (`L2-051`) |
| GET | `/api/projects/{id}/issues` | `ProjectIssuesResponse` (returns `hasViewer: false` gracefully when no viewer exists) (`L2-051`) |
| GET | `/api/projects/{id}/doc?path=` | `ProjectDoc` strictly contained inside `<LocalPath>/docs/` (`400` on traversal/non-`.md`) (`L2-051`) |

```ts
interface WorkspaceSnapshot {
  operator: { name: 'Quinntyne Brown'; initials: 'QB' };
  settings: { theme: 'light' | 'dark'; trustedFolders: string[] };
  defaultDashboardId: string;
  dashboards: Dashboard[];            // ordered by position
  meetings: Meeting[];
  approvals: Approval[];              // pending only
  scheduledJobs: ScheduledJob[];
  telemetry: { label: string; value: string }[]; // Consulting 32.5 hrs · Photography 3 shoots · Savings rate 34.2%
  lifeAreas: LifeArea[];              // 8, canonical order (includes projects)
  familyMembers: FamilyMember[];      // 3
  agents: Agent[];                    // 8 seeded + custom
  conversations: Conversation[];      // first 50 by updatedAt desc
  conversationTotal: number;
  documents: Document[];              // all (client filters live)
  videos: Video[];
  projects: ProjectItem[];            // 8 seeded + custom open-source GitHub repos
}
interface Dashboard { id: string; name: string; cards: Card[] }
type CardKind = 'quick-chat' | 'meetings' | 'approvals' | 'scheduled' | 'life-pulse' | 'agents' | 'metrics' | 'note';
interface Card { id: string; kind: CardKind; title: string; colSpan: number; noteBody?: string | null }
interface Meeting { id: string; title: string; time: string; participants: string[]; leadAgentId: string; live: boolean; joinPrompt?: string | null; briefedAt?: string | null }
interface Approval { id: string; agentName: string; meta: string; title: string; detail: string }
interface ScheduledJob { id: string; title: string; agentName: string; cadence: string; paused: boolean; running: boolean }
interface Task { id: string; text: string; done: boolean; due?: string | null }
interface LifeArea { id: string; name: string; tagline: string; category: string; agentId: string; highlightLabel: string; highlightValue: string; nextMilestone: string; tasks: Task[]; quickPrompts: string[] }
interface FamilyMember { id: string; name: string; roleLabel: string; shortMeta: string; age?: number | null; initials: string; tint: string; agentId: string; highlightLabel: string; highlightValue: string; nextMilestone: string; tasks: Task[]; quickPrompts: string[] }
interface Agent { id: string; name: string; specialty: string; domain: string; status: 'active' | 'in-meeting' | 'ready'; bio: string; activity: string; capabilities: string[]; initials: string; tint: string; custom: boolean }
interface FileRef { id: string; name: string; size: number; sizeLabel: string; kind: 'doc' | 'image' | 'code' | 'data' }
interface Message { id: string; sender: 'user' | 'agent'; agentId?: string | null; text: string; time: string; files: FileRef[]; folder?: string | null }
interface Conversation { id: string; title: string; agentId: string; time: string; folder?: string | null; lifeArea?: string | null; updatedAt: string; messages: Message[] }
interface Document { id: string; title: string; domain: string; agent: string; updated: string; type: string; excerpt: string }
interface Video { id: string; title: string; duration: string; domain: string; created: string; status: string; summary: string }
interface ProjectItem { id: string; name: string; gitHubUrl: string; localPath: string; category: string; description: string; position: number; hasViewer: boolean; openCount: number; inProgressCount: number; completedCount: number; totalCount: number; remainingEffortDays: number }
interface ProjectIssueDependency { number: string; title: string; status: string; fileName?: string | null; resolved: boolean }
interface ProjectIssue { projectId: string; projectName: string; number: string; fileName: string; title: string; status: 'open' | 'in-progress' | 'completed'; statusLabel: string; type: string; journey: string; effortDays: number; dependsOn: string[]; blockedBy: string[]; dependencies: ProjectIssueDependency[]; checkedCount: number; totalChecks: number; content: string }
interface IssuesSummary { total: number; open: number; inProgress: number; completed: number; blocked: number; remainingEffortDays: number; indexedProjects: number; projectsWithViewer: number }
interface ProjectIssuesResponse { project: ProjectItem; hasViewer: boolean; overviewMarkdown?: string | null; summary: IssuesSummary; issues: ProjectIssue[] }
interface AggregateIssuesResponse { summary: IssuesSummary; totalMatched: number; skip: number; take: number; issues: ProjectIssue[] }
interface ProjectDoc { projectId: string; path: string; title: string; content: string }
```

Seed data mirrors the canonical 18-screen Magic Patterns v2 dataset (`o23nt8cjBzPcRRCSzVuSa8`) and `docs/mocks/`: `3` dashboards (`Daily HQ` default), `2` meetings, `2` approvals, `3` scheduled jobs, `7` life areas, `3` family members, `8` agents, `4` recent conversations (`PR #418 dead-letter retry backoff`, `Chen family 65 selects & delivery`, `Q4 tax reserve calculation ($4,620)`, `Weeknight high-protein dinners`), `7` documents (with summaries, key facts, and file paths), `4` videos (with clickable chapters), and `4` trusted folders (`C:\projects\tutti-hq`, `C:\consulting\northstar-api`, `C:\photos\2026-chen-family`, `C:\Users\quinn\Documents\LifeStack`).

## Mutations

| Method | Path | Body | Response | Notes |
| --- | --- | --- | --- | --- |
| POST | `/api/dashboards` | `{ name }` | `201 Dashboard` | Starter cards: `Ask Tutti Bot` quick-chat 12, `Note` titled `<name>` 6, `Agents` 6 (`L2-009`) |
| PATCH | `/api/dashboards/{id}` | `{ name }` | `Dashboard` | `L2-010` |
| DELETE | `/api/dashboards/{id}` | — | `{ defaultDashboardId, dashboards }` | `409` when it is the last dashboard; deleting the default reassigns default to the first remaining |
| PUT | `/api/dashboards/{id}/default` | — | `{ defaultDashboardId }` | `L2-008` |
| POST | `/api/dashboards/{id}/cards` | `{ kind }` | `201 Card` | Template title/span: quick-chat `Ask Tutti Bot` 12, meetings `Meetings` 6, approvals `Approvals` 6, scheduled `Scheduled work` 6, life-pulse `Life Stack` 6, agents `Agents` 6, metrics `Telemetry` 12, note `Note` 4 (`L2-012`) |
| PATCH | `/api/dashboards/{id}/cards/{cardId}` | `{ title?, noteBody?, colSpan? }` | `Card` | colSpan clamped/validated to `[3,12]` (`L2-013`, `L2-014`) |
| DELETE | `/api/dashboards/{id}/cards/{cardId}` | — | `204` | |
| PUT | `/api/dashboards/{id}/layout` | `{ cards: [{ id, colSpan }] }` | `Dashboard` | Full ordered card list; must contain exactly the dashboard's card ids (`L2-014`) |
| POST | `/api/meetings/{id}/brief` | — | `Meeting` | Records brief (audit) (`L2-016`) |
| POST | `/api/approvals/{id}/decision` | `{ decision: 'approve' \| 'hold' }` | `204` | Audited; removes from pending (`L2-016`, `L2-039`) |
| POST | `/api/scheduled-jobs/{id}/run` | — | `ScheduledJob` (`running: true`) | Audited (`L2-017`) |
| PUT | `/api/scheduled-jobs/{id}/paused` | `{ paused }` | `ScheduledJob` | Audited |
| POST | `/api/life-areas/{id}/tasks` | `{ text }` | `201 Task` | Prepended, `done: false`, `due: null` (`L2-019`) |
| PATCH | `/api/life-areas/{id}/tasks/{taskId}` | `{ done }` | `Task` | |
| POST | `/api/family-members/{id}/tasks` | `{ text }` | `201 Task` | `L2-021` |
| PATCH | `/api/family-members/{id}/tasks/{taskId}` | `{ done }` | `Task` | |
| POST | `/api/uploads` | multipart `files` | `201 FileRef[]` | ≤ 25 MB per file, ≤ 100 MB per request; reject executables `.exe .bat .cmd .ps1 .sh .dll .msi .com .scr`; classify image `.png .jpg .jpeg .webp .raw .cr3 .arw`, code `.ts .tsx .js .py .cs .json .md`, data `.csv .xlsx .pdf`, else doc for allowlisted doc types `.txt .doc .docx .rtf .pptx .log .xml .yaml .yml .html`; stored outside web root, never served (`L2-023`, `L2-032`) |
| POST | `/api/folders/validate` | `{ path }` | `{ path }` canonical | `400` empty/relative; `403` outside trusted folders, traversal, system dirs, symlink escape (`L2-024`, `L2-033`) |
| POST | `/api/conversations` | `{ agentId, text, folder?, fileIds?, lifeArea? }` | `201 Conversation` | Creates conversation with user + simulated agent message; title = first 44 chars of text (or first file name) |
| POST | `/api/conversations/{id}/messages` | `{ agentId?, text, folder?, fileIds? }` | `Conversation` | Appends user + agent message; `time: "Just now"`; bumps `updatedAt` |
| POST | `/api/agents` | `{ name, specialty, domain }` | `201 Agent` | Initials: first letters of first two words, else first two letters, uppercase; status `ready`; tint derived deterministically (`L2-026`) |
| PUT | `/api/settings/theme` | `{ theme }` | `{ theme }` | `L2-002` |
| POST | `/api/settings/trusted-folders` | `{ path }` | `201 { trustedFolders }` | Must be absolute, no `..`, not a duplicate (case-insensitive), not a system dir; audited (`L2-029`) |
| DELETE | `/api/settings/trusted-folders?path=` | — | `{ trustedFolders }` | Audited |
| POST | `/api/documents/{id}/open` | — | `204` | |
| POST | `/api/videos/{id}/play` | — | `204` | |
| POST | `/api/vanessa/ledger/bills` | `{ title, fullAmount, dateLabel?, cycle, kids, promoNote?, note? }` | `201 DueQLedgerEntry` | 50/50 split (`partnerShare = round(fullAmount / 2, 2)`); `fullAmount >= 0`; audited (`L2-044`) |
| POST | `/api/vanessa/ledger/loans` | `{ title?, amount, dateLabel?, method, note? }` | `201 DueQLedgerEntry` | 100% due to Q (`amount > 0`); audited (`L2-044`) |
| POST | `/api/vanessa/ledger/payments` | `{ amount, dateLabel?, method, note? }` | `201 DueQLedgerEntry` | Payment from Vanessa (`amount > 0`); audited (`L2-044`) |
| PATCH | `/api/vanessa/ledger/{id}/settled` | `{ settled }` | `DueQLedgerEntry` | Toggles settled on bills and loans (`400` on payments, `404` if missing) (`L2-044`) |
| DELETE | `/api/vanessa/ledger/{id}` | — | `204` | Audited (`L2-044`) |
| POST | `/api/vanessa/rules/{id}/log-debit` | — | `201 DueQLedgerEntry` | Logs rule amount (or `$0.00` when `nextIsFreeMonth` is true) as a 50/50 bill (`L2-044`) |
| POST | `/api/vanessa/rules/{id}/toggle-free-month` | — | `DueQRecurringRule` | Toggles 3+1 promo next free month state (`L2-044`) |
| PUT | `/api/vanessa/outings/{id}/saved` | `{ saved }` | `{ savedOutingIds }` | Persists saved/unsaved Oggio outing ID (`404` if unknown outing) (`L2-045`) |
| POST | `/api/conversations/{id}/messages/{messageId}/retry` | — | `Conversation` | Deterministically regenerates specialist reply via `SimulatedAgentEngine` (`L2-022`, `L2-040`) |
| POST | `/api/life-areas/{id}/entries` | `LifeAreaEntryRequest` | `201 LifeAreaEntry` | Domain-specific create actions: `Book shoot`, `Log hours`, `Log workout`, `Log meal`, `Add item`, `Record transfer` (`L2-048`) |
| PATCH | `/api/life-areas/{id}/entries/{entryId}` | `PatchLifeAreaEntryRequest` | `LifeAreaEntry` | Updates entry status, checked state, or metrics (`L2-048`) |
| DELETE | `/api/life-areas/{id}/entries/{entryId}` | — | `204` | Soft-deletes entry for `Undo` restore window (`L2-048`, `L2-049`) |
| POST | `/api/life-areas/{id}/entries/{entryId}/restore` | — | `LifeAreaEntry` | Restores a soft-deleted domain entry (`L2-048`, `L2-049`) |
| POST | `/api/life-areas/nutrition/water` | `{ deltaLiters }` | `NutritionDailyState` | Adjusts daily water hydration total (`L2-048`) |
| POST | `/api/life-areas/shopping/clear-bought` | — | `{ batchId, clearedIds }` | Bulk-clears checked shopping items with batch undo support (`L2-048`, `L2-049`) |
| POST | `/api/life-areas/shopping/restore-bought` | `{ batchId }` | `LifeAreaEntry[]` | Restores a previously cleared shopping batch (`L2-048`, `L2-049`) |
| POST | `/api/family-members/shared-week` | `CreateSharedWeekEventRequest` | `201 SharedFamilyWeekEvent` | Adds event to Wife and Kids Shared Family Week (`L2-020`) |
| DELETE | `/api/family-members/shared-week/{id}` | — | `204` | Removes event from Shared Family Week (`L2-020`) |
| DELETE | `/api/agents/{id}` | — | `204` | Removes custom specialist agents only (`409` on seeded specialists; audited) (`L2-026`) |
| DELETE | `/api/documents/{id}` | — | `204` | Soft-deletes document with `Undo` restore window; audited (`L2-027`, `L2-049`) |
| POST | `/api/documents/{id}/restore` | — | `Document` | Restores a soft-deleted document; audited (`L2-027`, `L2-049`) |
| POST | `/api/videos/{id}/chapters/{chapterId}/seek` | — | `Video` | Persists `lastChapterId` and play telemetry; audited (`L2-028`) |
| POST | `/api/projects` | `{ id?, name, gitHubUrl, localPath?, category?, description? }` | `201 ProjectItem` | Validates non-empty name & `https://` GitHub URL; audited (`L2-050`) |
| PATCH | `/api/projects/{id}` | `{ name?, gitHubUrl?, localPath?, category?, description? }` | `ProjectItem` | Partial update with validation; audited (`L2-050`) |
| DELETE | `/api/projects/{id}` | — | `204` | Removes project record only (local repo untouched); audited (`L2-050`) |

## Simulated agent engine (`L2-040`)

Deterministic, no network. Reply text for agent `A` (name, specialty) given user text `T`, files `F`, folder `P`:

```
{A.name} · {A.specialty}: {persona line for A}{folder note}{file note} Next step: {deterministic step chosen by stable hash of T among 3 persona steps}.
```

- folder note: ` Working inside {P}.`
- file note: ` Reviewed {n} attached file(s): {comma-separated names}.`
- Custom agents use the persona line `I'm focused on {specialty} for {domain}.`

Agent runs referencing a folder emit telemetry (agent id, folder, duration ms, outcome) and an audit event (`L2-039`).
