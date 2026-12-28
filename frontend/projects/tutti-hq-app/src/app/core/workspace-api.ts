import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, timeout } from 'rxjs';
import {
  Agent,
  AggregateIssuesResponse,
  BillingCycle,
  Card,
  CardKind,
  Conversation,
  CreateProjectPayload,
  Dashboard,
  DueQLedgerEntry,
  DueQRecurringRule,
  FileRef,
  KidId,
  LifeAreaEntry,
  Meeting,
  NutritionDailyState,
  Page,
  PaymentMethod,
  Problem,
  ProjectDoc,
  ProjectIssuesResponse,
  ProjectItem,
  ScheduledJob,
  SharedFamilyWeekEvent,
  Task,
  UpdateProjectPayload,
  VanessaWorkspace,
  WorkspaceDocument,
  WorkspaceSnapshot,
} from './models';

const REQUEST_TIMEOUT_MS = 15000;

/** Thin typed client for the Tutti HQ .NET API (docs/detailed-designs/api-contract.md). */
@Injectable({ providedIn: 'root' })
export class WorkspaceApi {
  private readonly http = inject(HttpClient);

  private t<T>(o: Observable<T>): Observable<T> {
    return o.pipe(timeout(REQUEST_TIMEOUT_MS));
  }

  workspace(): Observable<WorkspaceSnapshot> {
    return this.t(this.http.get<WorkspaceSnapshot>('/api/workspace'));
  }
  conversations(skip: number, take: number): Observable<Page<Conversation>> {
    return this.t(this.http.get<Page<Conversation>>('/api/conversations', { params: { skip, take } }));
  }

  createDashboard(name: string): Observable<Dashboard> {
    return this.t(this.http.post<Dashboard>('/api/dashboards', { name }));
  }
  renameDashboard(id: string, name: string): Observable<Dashboard> {
    return this.t(this.http.patch<Dashboard>(`/api/dashboards/${enc(id)}`, { name }));
  }
  deleteDashboard(id: string): Observable<{ defaultDashboardId: string; dashboards: Dashboard[] }> {
    return this.t(this.http.delete<{ defaultDashboardId: string; dashboards: Dashboard[] }>(`/api/dashboards/${enc(id)}`));
  }
  setDefaultDashboard(id: string): Observable<{ defaultDashboardId: string }> {
    return this.t(this.http.put<{ defaultDashboardId: string }>(`/api/dashboards/${enc(id)}/default`, {}));
  }
  addCard(dashboardId: string, kind: CardKind): Observable<Card> {
    return this.t(this.http.post<Card>(`/api/dashboards/${enc(dashboardId)}/cards`, { kind }));
  }
  updateCard(dashboardId: string, cardId: string, patch: Partial<Pick<Card, 'title' | 'noteBody' | 'colSpan'>>): Observable<Card> {
    return this.t(this.http.patch<Card>(`/api/dashboards/${enc(dashboardId)}/cards/${enc(cardId)}`, patch));
  }
  deleteCard(dashboardId: string, cardId: string): Observable<void> {
    return this.t(this.http.delete<void>(`/api/dashboards/${enc(dashboardId)}/cards/${enc(cardId)}`));
  }
  saveLayout(dashboardId: string, cards: { id: string; colSpan: number }[]): Observable<Dashboard> {
    return this.t(this.http.put<Dashboard>(`/api/dashboards/${enc(dashboardId)}/layout`, { cards }));
  }

  briefMeeting(id: string): Observable<Meeting> {
    return this.t(this.http.post<Meeting>(`/api/meetings/${enc(id)}/brief`, {}));
  }
  decideApproval(id: string, decision: 'approve' | 'hold'): Observable<void> {
    return this.t(this.http.post<void>(`/api/approvals/${enc(id)}/decision`, { decision }));
  }
  runJob(id: string): Observable<ScheduledJob> {
    return this.t(this.http.post<ScheduledJob>(`/api/scheduled-jobs/${enc(id)}/run`, {}));
  }
  pauseJob(id: string, paused: boolean): Observable<ScheduledJob> {
    return this.t(this.http.put<ScheduledJob>(`/api/scheduled-jobs/${enc(id)}/paused`, { paused }));
  }

  addTask(scope: 'life-areas' | 'family-members', ownerId: string, text: string): Observable<Task> {
    return this.t(this.http.post<Task>(`/api/${scope}/${enc(ownerId)}/tasks`, { text }));
  }
  toggleTask(scope: 'life-areas' | 'family-members', ownerId: string, taskId: string, done: boolean): Observable<Task> {
    return this.t(this.http.patch<Task>(`/api/${scope}/${enc(ownerId)}/tasks/${enc(taskId)}`, { done }));
  }

  upload(files: File[]): Observable<FileRef[]> {
    const form = new FormData();
    files.forEach((f) => form.append('files', f, f.name));
    return this.t(this.http.post<FileRef[]>('/api/uploads', form));
  }
  validateFolder(path: string): Observable<{ path: string }> {
    return this.t(this.http.post<{ path: string }>('/api/folders/validate', { path }));
  }
  startConversation(body: { agentId: string; text: string; folder?: string | null; fileIds?: string[]; lifeArea?: string | null }): Observable<Conversation> {
    return this.t(this.http.post<Conversation>('/api/conversations', body));
  }
  sendMessage(id: string, body: { agentId?: string; text: string; folder?: string | null; fileIds?: string[] }): Observable<Conversation> {
    return this.t(this.http.post<Conversation>(`/api/conversations/${enc(id)}/messages`, body));
  }
  retryMessage(conversationId: string, messageId: string): Observable<Conversation> {
    return this.t(this.http.post<Conversation>(`/api/conversations/${enc(conversationId)}/messages/${enc(messageId)}/retry`, {}));
  }

  createAgent(body: { name: string; specialty: string; domain: string }): Observable<Agent> {
    return this.t(this.http.post<Agent>('/api/agents', body));
  }
  deleteAgent(id: string): Observable<void> {
    return this.t(this.http.delete<void>(`/api/agents/${enc(id)}`));
  }
  setTheme(theme: 'light' | 'dark'): Observable<{ theme: string }> {
    return this.t(this.http.put<{ theme: string }>('/api/settings/theme', { theme }));
  }
  addTrustedFolder(path: string): Observable<{ trustedFolders: string[] }> {
    return this.t(this.http.post<{ trustedFolders: string[] }>('/api/settings/trusted-folders', { path }));
  }
  removeTrustedFolder(path: string): Observable<{ trustedFolders: string[] }> {
    return this.t(this.http.delete<{ trustedFolders: string[] }>('/api/settings/trusted-folders', { params: { path } }));
  }
  searchDocuments(q: string, skip = 0, take = 50): Observable<Page<WorkspaceDocument>> {
    return this.t(this.http.get<Page<WorkspaceDocument>>('/api/documents', { params: { q, skip, take } }));
  }
  openDocument(id: string): Observable<void> {
    return this.t(this.http.post<void>(`/api/documents/${enc(id)}/open`, {}));
  }
  deleteDocument(id: string): Observable<void> {
    return this.t(this.http.delete<void>(`/api/documents/${enc(id)}`));
  }
  restoreDocument(id: string): Observable<WorkspaceDocument> {
    return this.t(this.http.post<WorkspaceDocument>(`/api/documents/${enc(id)}/restore`, {}));
  }
  playVideo(id: string): Observable<void> {
    return this.t(this.http.post<void>(`/api/videos/${enc(id)}/play`, {}));
  }
  seekVideoChapter(videoId: string, chapterId: string): Observable<import('./models').Video> {
    return this.t(this.http.post<import('./models').Video>(`/api/videos/${enc(videoId)}/chapters/${enc(chapterId)}/seek`, {}));
  }

  vanessa(): Observable<VanessaWorkspace> {
    return this.t(this.http.get<VanessaWorkspace>('/api/vanessa'));
  }
  addDueQBill(body: {
    title: string;
    fullAmount: number;
    dateLabel: string;
    cycle: BillingCycle;
    kids: KidId[];
    promoNote?: string;
    note?: string;
  }): Observable<DueQLedgerEntry> {
    return this.t(this.http.post<DueQLedgerEntry>('/api/vanessa/ledger/bills', body));
  }
  addDueQLoan(body: {
    title: string;
    amount: number;
    dateLabel: string;
    method: PaymentMethod;
    note?: string;
  }): Observable<DueQLedgerEntry> {
    return this.t(this.http.post<DueQLedgerEntry>('/api/vanessa/ledger/loans', body));
  }
  recordDueQPayment(body: {
    amount: number;
    dateLabel: string;
    method: PaymentMethod;
    note?: string;
  }): Observable<DueQLedgerEntry> {
    return this.t(this.http.post<DueQLedgerEntry>('/api/vanessa/ledger/payments', body));
  }
  setDueQSettled(id: string, settled: boolean): Observable<DueQLedgerEntry> {
    return this.t(this.http.patch<DueQLedgerEntry>(`/api/vanessa/ledger/${enc(id)}/settled`, { settled }));
  }
  deleteDueQEntry(id: string): Observable<void> {
    return this.t(this.http.delete<void>(`/api/vanessa/ledger/${enc(id)}`));
  }
  logDueQRuleDebit(ruleId: string): Observable<DueQLedgerEntry> {
    return this.t(this.http.post<DueQLedgerEntry>(`/api/vanessa/rules/${enc(ruleId)}/log-debit`, {}));
  }
  toggleDueQRuleFreeMonth(ruleId: string): Observable<DueQRecurringRule> {
    return this.t(this.http.post<DueQRecurringRule>(`/api/vanessa/rules/${enc(ruleId)}/toggle-free-month`, {}));
  }
  setSavedOuting(outingId: string, saved: boolean): Observable<{ savedOutingIds: string[] }> {
    return this.t(this.http.put<{ savedOutingIds: string[] }>(`/api/vanessa/outings/${enc(outingId)}/saved`, { saved }));
  }

  addLifeAreaEntry(areaId: string, body: Partial<LifeAreaEntry> & { title: string; category: string }): Observable<LifeAreaEntry> {
    return this.t(this.http.post<LifeAreaEntry>(`/api/life-areas/${enc(areaId)}/entries`, body));
  }
  updateLifeAreaEntry(areaId: string, entryId: string, body: Partial<LifeAreaEntry>): Observable<LifeAreaEntry> {
    return this.t(this.http.patch<LifeAreaEntry>(`/api/life-areas/${enc(areaId)}/entries/${enc(entryId)}`, body));
  }
  deleteLifeAreaEntry(areaId: string, entryId: string): Observable<void> {
    return this.t(this.http.delete<void>(`/api/life-areas/${enc(areaId)}/entries/${enc(entryId)}`));
  }
  restoreLifeAreaEntry(areaId: string, entryId: string): Observable<LifeAreaEntry> {
    return this.t(this.http.post<LifeAreaEntry>(`/api/life-areas/${enc(areaId)}/entries/${enc(entryId)}/restore`, {}));
  }
  adjustWater(deltaLiters: number): Observable<NutritionDailyState> {
    return this.t(this.http.post<NutritionDailyState>('/api/life-areas/nutrition/water', { deltaLiters }));
  }
  clearBoughtShopping(): Observable<{ batchId: string; clearedIds: string[] }> {
    return this.t(this.http.post<{ batchId: string; clearedIds: string[] }>('/api/life-areas/shopping/clear-bought', {}));
  }
  restoreBoughtShopping(batchId: string): Observable<LifeAreaEntry[]> {
    return this.t(this.http.post<LifeAreaEntry[]>('/api/life-areas/shopping/restore-bought', { batchId }));
  }
  addSharedWeekEvent(body: Omit<SharedFamilyWeekEvent, 'id'>): Observable<SharedFamilyWeekEvent> {
    return this.t(this.http.post<SharedFamilyWeekEvent>('/api/family-members/shared-week', body));
  }
  deleteSharedWeekEvent(eventId: string): Observable<void> {
    return this.t(this.http.delete<void>(`/api/family-members/shared-week/${enc(eventId)}`));
  }

  listProjects(): Observable<ProjectItem[]> {
    return this.t(this.http.get<ProjectItem[]>('/api/projects'));
  }
  createProject(body: CreateProjectPayload): Observable<ProjectItem> {
    return this.t(this.http.post<ProjectItem>('/api/projects', body));
  }
  updateProject(id: string, body: UpdateProjectPayload): Observable<ProjectItem> {
    return this.t(this.http.patch<ProjectItem>(`/api/projects/${enc(id)}`, body));
  }
  deleteProject(id: string): Observable<void> {
    return this.t(this.http.delete<void>(`/api/projects/${enc(id)}`));
  }
  getAggregateIssues(params: { project?: string; status?: string; type?: string; q?: string; skip?: number; take?: number } = {}): Observable<AggregateIssuesResponse> {
    const query: Record<string, string | number> = {};
    if (params.project && params.project !== 'all') query['project'] = params.project;
    if (params.status && params.status !== 'all') query['status'] = params.status;
    if (params.type && params.type !== 'all') query['type'] = params.type;
    if (params.q?.trim()) query['q'] = params.q.trim();
    if (params.skip != null) query['skip'] = params.skip;
    if (params.take != null) query['take'] = params.take;
    return this.t(this.http.get<AggregateIssuesResponse>('/api/projects/issues', { params: query }));
  }
  getProjectIssues(projectId: string): Observable<ProjectIssuesResponse> {
    return this.t(this.http.get<ProjectIssuesResponse>(`/api/projects/${enc(projectId)}/issues`));
  }
  getProjectDoc(projectId: string, path: string): Observable<ProjectDoc> {
    return this.t(this.http.get<ProjectDoc>(`/api/projects/${enc(projectId)}/doc`, { params: { path } }));
  }
}

function enc(v: string): string {
  return encodeURIComponent(v);
}

/** Extract a human-readable message from an API error (ProblemDetails aware). */
export function problemMessage(err: unknown, fallback = 'Something went wrong. Try again.'): string {
  if (err instanceof HttpErrorResponse) {
    const p = err.error as Problem | null;
    if (p && typeof p === 'object') {
      const first = p.errors ? Object.values(p.errors).flat()[0] : undefined;
      return first || p.detail || p.title || fallback;
    }
    if (err.status === 0) return 'Tutti HQ could not reach your local workspace store.';
  }
  if (err && typeof err === 'object' && 'name' in err && (err as { name: string }).name === 'TimeoutError') {
    return 'The workspace store took too long to respond.';
  }
  return fallback;
}

/** Field errors from a 400 ValidationProblemDetails (keys lower-cased). */
export function fieldErrors(err: unknown): Record<string, string> {
  const out: Record<string, string> = {};
  if (err instanceof HttpErrorResponse && err.error && typeof err.error === 'object') {
    const errors = (err.error as Problem).errors ?? {};
    for (const [k, v] of Object.entries(errors)) out[k.toLowerCase()] = v[0];
  }
  return out;
}
