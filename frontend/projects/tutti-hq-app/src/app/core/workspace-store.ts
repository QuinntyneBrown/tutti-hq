import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TuttiThemeService, TuttiToastService, clampColSpan } from '@tutti/ui';
import { Observable, firstValueFrom } from 'rxjs';
import {
  Agent,
  Approval,
  BillingCycle,
  Card,
  CardKind,
  Conversation,
  CreateProjectPayload,
  Dashboard,
  DueQLedgerEntry,
  DueQRecurringRule,
  FamilyMember,
  FileRef,
  KidId,
  LifeArea,
  LifeAreaEntry,
  Meeting,
  NutritionDailyState,
  OggioForecastDay,
  OggioOuting,
  PaymentMethod,
  ProjectItem,
  ScheduledJob,
  SharedFamilyWeekEvent,
  Task,
  UpdateProjectPayload,
  Video,
  WorkspaceDocument,
  computeRunningLedger,
  formatBalanceCad,
  formatCad,
} from './models';
import { WorkspaceApi, problemMessage } from './workspace-api';

export type LoadStatus = 'loading' | 'ready' | 'error';
export const MORNING_BRIEFING = 'Give me my morning briefing across consulting and photography.';
const RECENTS_PAGE = 50;

/**
 * Client-side workspace state hydrated from the .NET API (system of record).
 * Mutations are optimistic: state is snapshotted, updated, and rolled back with a
 * danger toast when the API fails or times out (L2-037).
 */
@Injectable({ providedIn: 'root' })
export class WorkspaceStore {
  private readonly api = inject(WorkspaceApi);
  private readonly toast = inject(TuttiToastService);
  private readonly theme = inject(TuttiThemeService);
  private readonly router = inject(Router);

  readonly status = signal<LoadStatus>('loading');
  readonly loadError = signal('');
  readonly operatorName = signal('Quinntyne Brown');
  readonly trustedFolders = signal<string[]>([]);
  readonly dashboards = signal<Dashboard[]>([]);
  readonly defaultDashboardId = signal('');
  readonly activeDashboardId = signal('');
  readonly editMode = signal(false);
  readonly meetings = signal<Meeting[]>([]);
  readonly approvals = signal<Approval[]>([]);
  readonly jobs = signal<ScheduledJob[]>([]);
  readonly telemetry = signal<{ label: string; value: string }[]>([]);
  readonly lifeAreas = signal<LifeArea[]>([]);
  readonly projects = signal<ProjectItem[]>([]);
  readonly familyMembers = signal<FamilyMember[]>([]);
  readonly agents = signal<Agent[]>([]);
  readonly conversations = signal<Conversation[]>([]);
  readonly conversationTotal = signal(0);
  readonly documents = signal<WorkspaceDocument[]>([]);
  readonly videos = signal<Video[]>([]);
  readonly vanessaEntries = signal<DueQLedgerEntry[]>([]);
  readonly vanessaRules = signal<DueQRecurringRule[]>([]);
  readonly vanessaTodayOutings = signal<OggioOuting[]>([]);
  readonly vanessaWeekForecast = signal<OggioForecastDay[]>([]);
  readonly vanessaBrowseOutings = signal<OggioOuting[]>([]);
  readonly vanessaSavedOutingIds = signal<string[]>([]);
  readonly lifeAreaEntries = signal<LifeAreaEntry[]>([]);
  readonly sharedFamilyWeek = signal<SharedFamilyWeekEvent[]>([]);
  readonly nutritionState = signal<NutritionDailyState>({
    waterLiters: 2.5,
    waterGoalLiters: 3.0,
    proteinGoalGrams: 185,
    calorieGoal: 2450,
  });

  readonly selectedAgentId = signal('tutti-bot');
  readonly activeConversationId = signal<string | null>(null);
  readonly sending = signal(false);

  readonly activeDashboard = computed(
    () => this.dashboards().find((d) => d.id === this.activeDashboardId()) ?? this.dashboards()[0] ?? null,
  );
  readonly activeConversation = computed(() => this.conversations().find((c) => c.id === this.activeConversationId()) ?? null);
  readonly hasMoreRecents = computed(() => this.conversations().length < this.conversationTotal());
  readonly vanessaRunningLedger = computed(() => computeRunningLedger(this.vanessaEntries()));
  readonly vanessaDueToQBalance = computed(() => {
    const rows = this.vanessaRunningLedger();
    return rows.length > 0 ? rows[0].runningBalance : 0;
  });

  entriesForArea(areaId: string): LifeAreaEntry[] {
    return this.lifeAreaEntries().filter((e) => e.areaId === areaId);
  }

  domainKpi(areaId: string): { metric: string; note: string } {
    const area = this.lifeAreas().find((a) => a.id === areaId);
    const active = this.entriesForArea(areaId);
    switch (areaId) {
      case 'wife-and-kids': {
        return { metric: formatBalanceCad(this.vanessaDueToQBalance()), note: 'Vanessa balance · 4 weekly lessons' };
      }
      case 'projects': {
        const list = this.projects();
        const openTotal = list.reduce((s, p) => s + p.openCount + p.inProgressCount, 0);
        return {
          metric: `${list.length} ${list.length === 1 ? 'repo' : 'repos'}`,
          note: `${openTotal} open ${openTotal === 1 ? 'issue' : 'issues'}`,
        };
      }
      case 'photography': {
        if (active.length === 0) return { metric: area?.headlineMetric || area?.highlightValue || '$0.00', note: area?.headlineNote || '' };
        const total = active.reduce((s, e) => s + e.numericValue, 0);
        const due = active.reduce((s, e) => s + e.secondaryNumericValue, 0);
        const editing = active.filter((e) => e.category.toLowerCase() === 'editing').length;
        return {
          metric: `$${total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
          note: `${active.length} active shoots · ${editing} editing · $${Math.round(due).toLocaleString('en-US')} due`,
        };
      }
      case 'software-consulting': {
        if (active.length === 0) return { metric: area?.headlineMetric || area?.highlightValue || '0 / 36h', note: area?.headlineNote || '' };
        const hours = active.filter((e) => e.category === 'hours').reduce((s, e) => s + e.numericValue, 0);
        const hStr = Number.isInteger(hours) ? `${hours}` : hours.toFixed(1);
        return { metric: `${hStr} / 36h`, note: `PR #418 ready · $${Math.round(hours * 200).toLocaleString('en-US')} unbilled` };
      }
      case 'health': {
        if (active.length === 0) return { metric: area?.headlineMetric || area?.highlightValue || '0 / 5', note: area?.headlineNote || '' };
        const done = active.filter((e) => e.checked && (e.category === 'cycling' || e.category === 'strength')).length;
        return { metric: `${done} / 5`, note: '195m Zone 2 · 7h 42m sleep' };
      }
      case 'nutrition': {
        if (active.length === 0) return { metric: area?.headlineMetric || area?.highlightValue || '0 / 185g', note: area?.headlineNote || '' };
        const ns = this.nutritionState();
        const protein = active.filter((e) => e.category === 'today').reduce((s, e) => s + e.numericValue, 0);
        return { metric: `${Math.round(protein)} / ${ns.proteinGoalGrams}g`, note: `Protein today · ${ns.waterLiters.toFixed(1)}L water` };
      }
      case 'shopping': {
        if (active.length === 0) return { metric: area?.headlineMetric || area?.highlightValue || '0 items', note: area?.headlineNote || '' };
        const needed = active.filter((e) => !e.checked);
        const stores = new Set(needed.map((e) => e.category).filter(Boolean)).size;
        const est = Math.round(needed.reduce((s, e) => s + e.numericValue, 0));
        return {
          metric: `${needed.length} ${needed.length === 1 ? 'item' : 'items'}`,
          note: `${stores} ${stores === 1 ? 'store' : 'stores'} · $${est.toLocaleString('en-US')} est.`,
        };
      }
      case 'finance-and-saving': {
        if (active.length === 0) return { metric: area?.headlineMetric || area?.highlightValue || '34.2%', note: area?.headlineNote || '' };
        const taxPending = active.filter((e) => e.category === 'tax' && !e.checked).reduce((s, e) => s + e.numericValue, 0);
        return {
          metric: '34.2%',
          note: taxPending > 0 ? `$${Math.round(taxPending).toLocaleString('en-US')} Q4 tax reserve Dec 31` : 'Q4 tax reserve settled',
        };
      }
      default:
        return { metric: area?.headlineMetric || area?.highlightValue || '', note: area?.headlineNote || '' };
    }
  }

  agent(id: string | null | undefined): Agent | undefined {
    return this.agents().find((a) => a.id === id);
  }

  // ---------------------------------------------------------------- loading
  async load(): Promise<void> {
    this.status.set('loading');
    try {
      const s = await firstValueFrom(this.api.workspace());
      this.operatorName.set(s.operator.name);
      this.trustedFolders.set(s.settings.trustedFolders);
      this.dashboards.set(s.dashboards);
      this.defaultDashboardId.set(s.defaultDashboardId);
      if (!s.dashboards.some((d) => d.id === this.activeDashboardId())) this.activeDashboardId.set(s.defaultDashboardId);
      this.meetings.set(s.meetings);
      this.approvals.set(s.approvals);
      this.jobs.set(s.scheduledJobs);
      this.telemetry.set(s.telemetry);
      this.lifeAreas.set(s.lifeAreas);
      this.familyMembers.set(s.familyMembers);
      this.agents.set(s.agents);
      this.conversations.set(s.conversations);
      this.conversationTotal.set(s.conversationTotal);
      this.documents.set(s.documents);
      this.videos.set(s.videos);
      if (s.vanessa) {
        this.vanessaEntries.set(s.vanessa.entries);
        this.vanessaRules.set(s.vanessa.rules);
        this.vanessaTodayOutings.set(s.vanessa.todayOutings);
        this.vanessaWeekForecast.set(s.vanessa.weekForecast);
        this.vanessaBrowseOutings.set(s.vanessa.browseOutings);
        this.vanessaSavedOutingIds.set(s.vanessa.savedOutingIds);
      }
      if (s.lifeAreaEntries) this.lifeAreaEntries.set(s.lifeAreaEntries);
      if (s.sharedFamilyWeek) this.sharedFamilyWeek.set(s.sharedFamilyWeek);
      if (s.nutritionState) this.nutritionState.set(s.nutritionState);
      if (s.projects) this.projects.set(s.projects);
      if (s.settings.theme !== this.theme.theme()) this.theme.set(s.settings.theme);
      this.status.set('ready');
    } catch (err) {
      this.loadError.set(problemMessage(err));
      this.status.set('error');
      this.toast.danger('Could not load your workspace', this.loadError());
    }
  }

  async loadMoreRecents(): Promise<void> {
    try {
      const page = await firstValueFrom(this.api.conversations(this.conversations().length, RECENTS_PAGE));
      const known = new Set(this.conversations().map((c) => c.id));
      this.conversations.update((list) => [...list, ...page.items.filter((c) => !known.has(c.id))]);
      this.conversationTotal.set(page.total);
    } catch (err) {
      this.toast.danger('Could not load more conversations', problemMessage(err));
    }
  }

  // ---------------------------------------------------------------- helpers
  private async optimistic<T>(apply: () => void, rollback: () => void, request: Observable<T>, failTitle: string): Promise<T | undefined> {
    apply();
    try {
      return await firstValueFrom(request);
    } catch (err) {
      rollback();
      this.toast.danger(failTitle, problemMessage(err));
      return undefined;
    }
  }

  private patchDashboard(id: string, fn: (d: Dashboard) => Dashboard): void {
    this.dashboards.update((list) => list.map((d) => (d.id === id ? fn(d) : d)));
  }

  // ---------------------------------------------------------------- theme
  async toggleTheme(): Promise<void> {
    const next = this.theme.theme() === 'dark' ? 'light' : 'dark';
    await this.setTheme(next);
  }

  async setTheme(next: 'light' | 'dark'): Promise<void> {
    const prev = this.theme.theme();
    if (prev === next) return;
    await this.optimistic(
      () => this.theme.set(next),
      () => this.theme.set(prev),
      this.api.setTheme(next),
      'Could not save appearance',
    );
  }

  // ---------------------------------------------------------------- dashboards
  selectDashboard(id: string): void {
    this.activeDashboardId.set(id);
  }

  goHome(): void {
    this.activeDashboardId.set(this.defaultDashboardId());
    this.editMode.set(false);
  }

  async createDashboard(name: string): Promise<Dashboard | undefined> {
    try {
      const d = await firstValueFrom(this.api.createDashboard(name));
      this.dashboards.update((list) => [...list, d]);
      this.activeDashboardId.set(d.id);
      this.editMode.set(true);
      this.toast.show(`Created dashboard "${d.name}"`);
      return d;
    } catch (err) {
      this.toast.danger('Could not create dashboard', problemMessage(err));
      throw err;
    }
  }

  async renameDashboard(id: string, name: string): Promise<void> {
    const prev = this.dashboards();
    const ok = await this.optimistic(
      () => this.patchDashboard(id, (d) => ({ ...d, name })),
      () => this.dashboards.set(prev),
      this.api.renameDashboard(id, name),
      'Could not rename dashboard',
    );
    if (ok) this.toast.show(`Renamed dashboard to "${name}"`);
  }

  async deleteDashboard(id: string): Promise<void> {
    const prev = { list: this.dashboards(), def: this.defaultDashboardId(), active: this.activeDashboardId() };
    const target = prev.list.find((d) => d.id === id);
    if (!target || prev.list.length <= 1) return;
    const remaining = prev.list.filter((d) => d.id !== id);
    const res = await this.optimistic(
      () => {
        this.dashboards.set(remaining);
        if (prev.active === id) this.activeDashboardId.set(remaining[0].id);
        if (prev.def === id) this.defaultDashboardId.set(remaining[0].id);
      },
      () => {
        this.dashboards.set(prev.list);
        this.defaultDashboardId.set(prev.def);
        this.activeDashboardId.set(prev.active);
      },
      this.api.deleteDashboard(id),
      `Could not delete "${target.name}"`,
    );
    if (res) {
      this.defaultDashboardId.set(res.defaultDashboardId);
      this.toast.show(`Deleted "${target.name}"`);
    }
  }

  async setDefaultDashboard(id: string): Promise<void> {
    const prev = this.defaultDashboardId();
    const target = this.dashboards().find((d) => d.id === id);
    const ok = await this.optimistic(
      () => this.defaultDashboardId.set(id),
      () => this.defaultDashboardId.set(prev),
      this.api.setDefaultDashboard(id),
      'Could not set default dashboard',
    );
    if (ok && target) this.toast.show(`Default dashboard set to "${target.name}"`);
  }

  async addCard(kind: CardKind, label: string): Promise<void> {
    const dash = this.activeDashboard();
    if (!dash) return;
    try {
      const card = await firstValueFrom(this.api.addCard(dash.id, kind));
      this.patchDashboard(dash.id, (d) => ({ ...d, cards: [...d.cards, card] }));
      this.toast.show(`Added ${label}`);
    } catch (err) {
      this.toast.danger(`Could not add ${label}`, problemMessage(err));
    }
  }

  /** Local-only card edit (inline typing); call persistCard to save. */
  editCardLocal(cardId: string, patch: Partial<Card>): void {
    const dash = this.activeDashboard();
    if (!dash) return;
    this.patchDashboard(dash.id, (d) => ({ ...d, cards: d.cards.map((c) => (c.id === cardId ? { ...c, ...patch } : c)) }));
  }

  async persistCard(cardId: string, patch: Partial<Pick<Card, 'title' | 'noteBody' | 'colSpan'>>, rollbackTo?: Card): Promise<void> {
    const dash = this.activeDashboard();
    if (!dash) return;
    try {
      const saved = await firstValueFrom(this.api.updateCard(dash.id, cardId, patch));
      const applied: Partial<Card> = {};
      if ('title' in patch) applied.title = saved.title;
      if ('noteBody' in patch) applied.noteBody = saved.noteBody;
      if ('colSpan' in patch) applied.colSpan = saved.colSpan;
      this.patchDashboard(dash.id, (d) => ({ ...d, cards: d.cards.map((c) => (c.id === cardId ? { ...c, ...applied } : c)) }));
    } catch (err) {
      if (rollbackTo) this.editCardLocal(cardId, rollbackTo);
      this.toast.danger('Could not save card', problemMessage(err));
    }
  }

  async deleteCard(cardId: string): Promise<void> {
    const dash = this.activeDashboard();
    if (!dash) return;
    const prev = dash.cards;
    const card = prev.find((c) => c.id === cardId);
    const ok = await this.optimistic(
      () => this.patchDashboard(dash.id, (d) => ({ ...d, cards: d.cards.filter((c) => c.id !== cardId) })),
      () => this.patchDashboard(dash.id, (d) => ({ ...d, cards: prev })),
      this.api.deleteCard(dash.id, cardId),
      'Could not delete card',
    );
    if (ok !== undefined && card) this.toast.show(`Deleted ${card.title}`);
  }

  moveCard(fromId: string, toId: string): Card[] | null {
    const dash = this.activeDashboard();
    if (!dash || fromId === toId) return null;
    const cards = [...dash.cards];
    const from = cards.findIndex((c) => c.id === fromId);
    const to = cards.findIndex((c) => c.id === toId);
    if (from < 0 || to < 0) return null;
    const [moved] = cards.splice(from, 1);
    cards.splice(to, 0, moved);
    this.patchDashboard(dash.id, (d) => ({ ...d, cards }));
    return cards;
  }

  resizeCardLocal(cardId: string, span: number): void {
    this.editCardLocal(cardId, { colSpan: clampColSpan(span) });
  }

  async persistLayout(previous: Card[]): Promise<void> {
    const dash = this.activeDashboard();
    if (!dash) return;
    try {
      const saved = await firstValueFrom(this.api.saveLayout(dash.id, dash.cards.map((c) => ({ id: c.id, colSpan: c.colSpan }))));
      this.patchDashboard(dash.id, (d) => ({ ...d, cards: saved.cards }));
    } catch (err) {
      this.patchDashboard(dash.id, (d) => ({ ...d, cards: previous }));
      this.toast.danger('Could not save layout', problemMessage(err));
    }
  }

  // ---------------------------------------------------------------- operational cards
  async briefMeeting(m: Meeting): Promise<void> {
    try {
      const saved = await firstValueFrom(this.api.briefMeeting(m.id));
      this.meetings.update((list) => list.map((x) => (x.id === m.id ? saved : x)));
      this.toast.show('Prepared agenda brief');
    } catch (err) {
      this.toast.danger('Could not prepare brief', problemMessage(err));
    }
  }

  async decide(a: Approval, decision: 'approve' | 'hold'): Promise<void> {
    const prev = this.approvals();
    const ok = await this.optimistic(
      () => this.approvals.set(prev.filter((x) => x.id !== a.id)),
      () => this.approvals.set(prev),
      this.api.decideApproval(a.id, decision),
      'Could not record decision',
    );
    if (ok !== undefined) this.toast.show(decision === 'approve' ? `Approved: ${a.title}` : `Held: ${a.title}`);
  }

  async runJob(job: ScheduledJob): Promise<void> {
    const prev = this.jobs();
    const saved = await this.optimistic(
      () => this.jobs.set(prev.map((j) => (j.id === job.id ? { ...j, running: true } : j))),
      () => this.jobs.set(prev),
      this.api.runJob(job.id),
      `Could not start ${job.title}`,
    );
    if (saved) {
      this.jobs.update((list) => list.map((j) => (j.id === job.id ? saved : j)));
      this.toast.show(`Started ${job.title}`);
    }
  }

  async toggleJobPause(job: ScheduledJob): Promise<void> {
    const prev = this.jobs();
    const paused = !job.paused;
    const saved = await this.optimistic(
      () => this.jobs.set(prev.map((j) => (j.id === job.id ? { ...j, paused } : j))),
      () => this.jobs.set(prev),
      this.api.pauseJob(job.id, paused),
      paused ? `Could not pause ${job.title}` : `Could not resume ${job.title}`,
    );
    if (saved) {
      this.jobs.update((list) => list.map((j) => (j.id === job.id ? saved : j)));
      this.toast.show(paused ? `Paused ${job.title}` : `Resumed ${job.title}`, 'info');
    }
  }

  // ---------------------------------------------------------------- Life Stack tasks
  async addAreaTask(area: LifeArea, text: string): Promise<boolean> {
    try {
      const task = await firstValueFrom(this.api.addTask('life-areas', area.id, text));
      this.lifeAreas.update((list) => list.map((a) => (a.id === area.id ? { ...a, tasks: [task, ...a.tasks] } : a)));
      this.toast.show(`Added task to ${area.name}`);
      return true;
    } catch (err) {
      this.toast.danger('Could not add task', problemMessage(err));
      return false;
    }
  }

  async toggleAreaTask(areaId: string, task: Task): Promise<void> {
    const prev = this.lifeAreas();
    const flip = (list: LifeArea[]) =>
      list.map((a) => (a.id === areaId ? { ...a, tasks: a.tasks.map((t) => (t.id === task.id ? { ...t, done: !task.done } : t)) } : a));
    await this.optimistic(
      () => this.lifeAreas.set(flip(prev)),
      () => this.lifeAreas.set(prev),
      this.api.toggleTask('life-areas', areaId, task.id, !task.done),
      'Could not update task',
    );
  }

  async addMemberTask(member: FamilyMember, text: string): Promise<boolean> {
    try {
      const task = await firstValueFrom(this.api.addTask('family-members', member.id, text));
      this.familyMembers.update((list) => list.map((m) => (m.id === member.id ? { ...m, tasks: [task, ...m.tasks] } : m)));
      this.toast.show(`Added task for ${member.name.split(' ')[0]}`);
      return true;
    } catch (err) {
      this.toast.danger('Could not add task', problemMessage(err));
      return false;
    }
  }

  async toggleMemberTask(memberId: string, task: Task): Promise<void> {
    const prev = this.familyMembers();
    const flip = (list: FamilyMember[]) =>
      list.map((m) => (m.id === memberId ? { ...m, tasks: m.tasks.map((t) => (t.id === task.id ? { ...t, done: !task.done } : t)) } : m));
    await this.optimistic(
      () => this.familyMembers.set(flip(prev)),
      () => this.familyMembers.set(prev),
      this.api.toggleTask('family-members', memberId, task.id, !task.done),
      'Could not update task',
    );
  }

  // ---------------------------------------------------------------- chat
  /** Open Chat with an agent, optionally sending a first prompt as a new conversation. */
  async openChatWith(agentId: string, prompt?: string, lifeArea?: string | null): Promise<void> {
    this.selectedAgentId.set(agentId);
    this.activeConversationId.set(null);
    await this.router.navigate(['/chat']);
    if (prompt) await this.send({ text: prompt, files: [], folder: null, lifeArea });
  }

  newChat(): void {
    this.activeConversationId.set(null);
  }

  openConversation(id: string): void {
    const conv = this.conversations().find((c) => c.id === id);
    if (!conv) return;
    this.activeConversationId.set(id);
    this.selectedAgentId.set(conv.agentId);
  }

  async send(msg: { text: string; files: FileRef[]; folder: string | null; lifeArea?: string | null }): Promise<boolean> {
    const agentId = this.selectedAgentId();
    const active = this.activeConversation();
    const fileIds = msg.files.map((f) => f.id);
    this.sending.set(true);
    const optimisticMsg = {
      id: `pending-${Date.now()}`,
      sender: 'user' as const,
      text: msg.text,
      time: 'Just now',
      files: msg.files,
      folder: msg.folder,
    };
    const prev = this.conversations();
    const pendingId = active?.id ?? `pending-conv-${Date.now()}`;
    if (active) {
      this.conversations.set([
        { ...active, time: 'Just now', messages: [...active.messages, optimisticMsg] },
        ...prev.filter((c) => c.id !== active.id),
      ]);
    } else {
      this.conversations.set([
        { id: pendingId, title: (msg.text || msg.files[0]?.name || 'New conversation').slice(0, 44), agentId, time: 'Just now', folder: msg.folder, updatedAt: new Date().toISOString(), messages: [optimisticMsg] },
        ...prev,
      ]);
      this.activeConversationId.set(pendingId);
    }
    try {
      const conv = await firstValueFrom(
        active
          ? this.api.sendMessage(active.id, { agentId, text: msg.text, folder: msg.folder, fileIds })
          : this.api.startConversation({ agentId, text: msg.text, folder: msg.folder, fileIds, lifeArea: msg.lifeArea ?? null }),
      );
      this.conversations.set([conv, ...prev.filter((c) => c.id !== conv.id)]);
      if (!active) this.conversationTotal.update((n) => n + 1);
      this.activeConversationId.set(conv.id);
      return true;
    } catch (err) {
      this.conversations.set(prev);
      this.activeConversationId.set(active?.id ?? null);
      this.toast.danger('Message not sent', problemMessage(err));
      return false;
    } finally {
      this.sending.set(false);
    }
  }

  async retryMessage(conversationId: string, messageId: string): Promise<boolean> {
    try {
      const conv = await firstValueFrom(this.api.retryMessage(conversationId, messageId));
      this.conversations.update((list) => [conv, ...list.filter((c) => c.id !== conv.id)]);
      this.toast.show('Regenerated reply');
      return true;
    } catch (err) {
      this.toast.danger('Could not retry reply', problemMessage(err));
      return false;
    }
  }

  // ---------------------------------------------------------------- agents & settings
  async createAgent(body: { name: string; specialty: string; domain: string }): Promise<Agent> {
    const agent = await firstValueFrom(this.api.createAgent(body));
    this.agents.update((list) => [...list, agent]);
    this.toast.show(`Added agent ${agent.name} (${agent.specialty})`);
    return agent;
  }

  async deleteAgent(agent: Agent): Promise<boolean> {
    const prev = this.agents();
    const ok = await this.optimistic(
      () => this.agents.set(prev.filter((a) => a.id !== agent.id)),
      () => this.agents.set(prev),
      this.api.deleteAgent(agent.id),
      `Could not delete ${agent.name}`,
    );
    if (ok !== undefined) {
      this.toast.show(`Deleted agent ${agent.name}`);
      return true;
    }
    return false;
  }

  // ---------------------------------------------------------------- documents
  async deleteDocumentWithUndo(doc: WorkspaceDocument): Promise<void> {
    const prev = this.documents();
    const ok = await this.optimistic(
      () => this.documents.set(prev.filter((d) => d.id !== doc.id)),
      () => this.documents.set(prev),
      this.api.deleteDocument(doc.id),
      `Could not delete "${doc.title}"`,
    );
    if (ok !== undefined) {
      this.toast.show(`Deleted "${doc.title}"`, 'success', undefined, {
        label: 'Undo',
        handler: async () => {
          try {
            const restored = await firstValueFrom(this.api.restoreDocument(doc.id));
            this.documents.update((list) => [restored, ...list.filter((d) => d.id !== restored.id)]);
            this.toast.show(`Restored "${restored.title}"`);
          } catch (err) {
            this.toast.danger('Could not restore document', problemMessage(err));
          }
        },
      });
    }
  }

  async addTrustedFolder(path: string): Promise<void> {
    const res = await firstValueFrom(this.api.addTrustedFolder(path));
    this.trustedFolders.set(res.trustedFolders);
    this.toast.show(`Added trusted folder: ${path}`);
  }

  async removeTrustedFolder(path: string): Promise<void> {
    const prev = this.trustedFolders();
    const res = await this.optimistic(
      () => this.trustedFolders.set(prev.filter((p) => p !== path)),
      () => this.trustedFolders.set(prev),
      this.api.removeTrustedFolder(path),
      `Could not remove ${path}`,
    );
    if (res) {
      this.trustedFolders.set(res.trustedFolders);
      this.toast.show(`Removed ${path}`);
    }
  }

  // ---------------------------------------------------------------- videos
  async seekVideoChapter(videoId: string, chapterId: string): Promise<void> {
    const prev = this.videos();
    const updated = await this.optimistic(
      () => this.videos.set(prev.map((v) => (v.id === videoId ? { ...v, lastChapterId: chapterId } : v))),
      () => this.videos.set(prev),
      this.api.seekVideoChapter(videoId, chapterId),
      'Could not seek chapter',
    );
    if (updated) {
      this.videos.update((list) => list.map((v) => (v.id === updated.id ? updated : v)));
    }
  }

  // ---------------------------------------------------------------- Vanessa DueQ & Oggio
  async addDueQBill(bill: {
    title: string;
    fullAmount: number;
    dateLabel: string;
    cycle: BillingCycle;
    kids: KidId[];
    promoNote?: string;
    note?: string;
  }): Promise<boolean> {
    try {
      const created = await firstValueFrom(this.api.addDueQBill(bill));
      this.vanessaEntries.update((list) => [...list, created]);
      const share = created.partnerShare ?? 0;
      this.toast.show(
        share === 0
          ? `Logged $0.00 free promo cycle for ${created.title}`
          : `Added ${created.title} (+${formatCad(share)} due to Q)`,
      );
      return true;
    } catch (err) {
      this.toast.danger('Could not add bill', problemMessage(err));
      return false;
    }
  }

  async addDueQLoan(loan: {
    title: string;
    amount: number;
    dateLabel: string;
    method: PaymentMethod;
    note?: string;
  }): Promise<boolean> {
    try {
      const created = await firstValueFrom(this.api.addDueQLoan(loan));
      this.vanessaEntries.update((list) => [...list, created]);
      this.toast.show(`Added +${formatCad(created.amount ?? loan.amount)} lent to Vanessa`);
      return true;
    } catch (err) {
      this.toast.danger('Could not add loan', problemMessage(err));
      return false;
    }
  }

  async recordDueQPayment(payment: {
    amount: number;
    dateLabel: string;
    method: PaymentMethod;
    note?: string;
  }): Promise<boolean> {
    try {
      const created = await firstValueFrom(this.api.recordDueQPayment(payment));
      this.vanessaEntries.update((list) => [...list, created]);
      this.toast.show(`Recorded ${formatCad(created.amount ?? payment.amount)} payment from Vanessa`);
      return true;
    } catch (err) {
      this.toast.danger('Could not record payment', problemMessage(err));
      return false;
    }
  }

  async toggleDueQSettled(entry: DueQLedgerEntry): Promise<void> {
    if (entry.kind === 'payment') return;
    const prev = this.vanessaEntries();
    const nextSettled = !entry.settled;
    await this.optimistic(
      () => this.vanessaEntries.set(prev.map((e) => (e.id === entry.id ? { ...e, settled: nextSettled } : e))),
      () => this.vanessaEntries.set(prev),
      this.api.setDueQSettled(entry.id, nextSettled),
      'Could not update entry',
    );
  }

  async deleteDueQEntry(entryId: string): Promise<void> {
    const prev = this.vanessaEntries();
    const ok = await this.optimistic(
      () => this.vanessaEntries.set(prev.filter((e) => e.id !== entryId)),
      () => this.vanessaEntries.set(prev),
      this.api.deleteDueQEntry(entryId),
      'Could not remove entry',
    );
    if (ok !== undefined) this.toast.show('Removed entry from ledger');
  }

  async logDueQRuleDebit(ruleId: string): Promise<void> {
    try {
      const created = await firstValueFrom(this.api.logDueQRuleDebit(ruleId));
      this.vanessaEntries.update((list) => [...list, created]);
      const share = created.partnerShare ?? 0;
      this.toast.show(
        share === 0
          ? `Logged $0.00 free promo cycle for ${created.title}`
          : `Added ${created.title} (+${formatCad(share)} due to Q)`,
      );
    } catch (err) {
      this.toast.danger('Could not log auto-debit', problemMessage(err));
    }
  }

  async toggleDueQRuleFreeMonth(ruleId: string): Promise<void> {
    try {
      const updated = await firstValueFrom(this.api.toggleDueQRuleFreeMonth(ruleId));
      this.vanessaRules.update((list) => list.map((r) => (r.id === updated.id ? updated : r)));
      this.toast.show('Updated 3+1 promo rule');
    } catch (err) {
      this.toast.danger('Could not update promo rule', problemMessage(err));
    }
  }

  async toggleSaveOuting(outing: OggioOuting): Promise<void> {
    const prev = this.vanessaSavedOutingIds();
    const exists = prev.includes(outing.id);
    const next = exists ? prev.filter((id) => id !== outing.id) : [...prev, outing.id];
    const res = await this.optimistic(
      () => this.vanessaSavedOutingIds.set(next),
      () => this.vanessaSavedOutingIds.set(prev),
      this.api.setSavedOuting(outing.id, !exists),
      exists ? `Could not unsave "${outing.title}"` : `Could not save "${outing.title}"`,
    );
    if (res) {
      this.vanessaSavedOutingIds.set(res.savedOutingIds);
      this.toast.show(exists ? `Unsaved "${outing.title}"` : `Saved "${outing.title}"`);
    }
  }

  // ---------------------------------------------------------------- Life Stack v2 Entries & Shared Week
  async addLifeAreaEntry(
    areaId: string,
    body: Partial<LifeAreaEntry> & { title: string; category: string },
    toastMessage?: string,
  ): Promise<LifeAreaEntry | undefined> {
    try {
      const created = await firstValueFrom(this.api.addLifeAreaEntry(areaId, body));
      this.lifeAreaEntries.update((list) => [created, ...list]);
      this.toast.show(toastMessage || `Added "${created.title}"`);
      return created;
    } catch (err) {
      this.toast.danger('Could not add item', problemMessage(err));
      return undefined;
    }
  }

  async updateLifeAreaEntry(
    areaId: string,
    entry: LifeAreaEntry,
    patch: Partial<LifeAreaEntry>,
    toastMessage?: string,
  ): Promise<LifeAreaEntry | undefined> {
    const prev = this.lifeAreaEntries();
    const updated = await this.optimistic(
      () => this.lifeAreaEntries.set(prev.map((e) => (e.id === entry.id ? { ...e, ...patch } : e))),
      () => this.lifeAreaEntries.set(prev),
      this.api.updateLifeAreaEntry(areaId, entry.id, patch),
      'Could not update item',
    );
    if (updated) {
      this.lifeAreaEntries.update((list) => list.map((e) => (e.id === updated.id ? updated : e)));
      if (toastMessage) this.toast.show(toastMessage);
    }
    return updated;
  }

  async deleteLifeAreaEntryWithUndo(areaId: string, entry: LifeAreaEntry): Promise<void> {
    const prev = this.lifeAreaEntries();
    const ok = await this.optimistic(
      () => this.lifeAreaEntries.set(prev.filter((e) => e.id !== entry.id)),
      () => this.lifeAreaEntries.set(prev),
      this.api.deleteLifeAreaEntry(areaId, entry.id),
      `Could not delete "${entry.title}"`,
    );
    if (ok !== undefined) {
      this.toast.show(`Deleted "${entry.title}"`, 'success', undefined, {
        label: 'Undo',
        handler: async () => {
          try {
            const restored = await firstValueFrom(this.api.restoreLifeAreaEntry(areaId, entry.id));
            this.lifeAreaEntries.update((list) => [...list, restored]);
            this.toast.show(`Restored "${restored.title}"`);
          } catch (err) {
            this.toast.danger('Could not restore item', problemMessage(err));
          }
        },
      });
    }
  }

  async adjustWater(deltaLiters: number): Promise<void> {
    const prev = this.nutritionState();
    const nextWater = Math.max(0, Math.round((prev.waterLiters + deltaLiters) * 10) / 10);
    const saved = await this.optimistic(
      () => this.nutritionState.set({ ...prev, waterLiters: nextWater }),
      () => this.nutritionState.set(prev),
      this.api.adjustWater(deltaLiters),
      'Could not update water intake',
    );
    if (saved) {
      this.nutritionState.set(saved);
      this.toast.show(`Water logged (${saved.waterLiters.toFixed(1)}L today)`);
    }
  }

  async clearBoughtShopping(): Promise<void> {
    const prev = this.lifeAreaEntries();
    const boughtCount = prev.filter((e) => e.areaId === 'shopping' && e.checked).length;
    if (boughtCount === 0) return;
    const res = await this.optimistic(
      () => this.lifeAreaEntries.set(prev.filter((e) => !(e.areaId === 'shopping' && e.checked))),
      () => this.lifeAreaEntries.set(prev),
      this.api.clearBoughtShopping(),
      'Could not clear bought items',
    );
    if (res) {
      this.toast.show(`Cleared ${res.clearedIds.length} bought ${res.clearedIds.length === 1 ? 'item' : 'items'}`, 'success', undefined, {
        label: 'Undo',
        handler: async () => {
          try {
            const restored = await firstValueFrom(this.api.restoreBoughtShopping(res.batchId));
            this.lifeAreaEntries.update((list) => [...list.filter((e) => e.areaId !== 'shopping'), ...restored]);
            this.toast.show(`Restored ${res.clearedIds.length} bought ${res.clearedIds.length === 1 ? 'item' : 'items'}`);
          } catch (err) {
            this.toast.danger('Could not restore bought items', problemMessage(err));
          }
        },
      });
    }
  }

  async addSharedWeekEvent(body: Omit<SharedFamilyWeekEvent, 'id'>): Promise<boolean> {
    try {
      const created = await firstValueFrom(this.api.addSharedWeekEvent(body));
      this.sharedFamilyWeek.update((list) => [created, ...list]);
      this.toast.show(`Added "${created.title}"`);
      return true;
    } catch (err) {
      this.toast.danger('Could not add family event', problemMessage(err));
      return false;
    }
  }

  async deleteSharedWeekEvent(event: SharedFamilyWeekEvent): Promise<void> {
    const prev = this.sharedFamilyWeek();
    const ok = await this.optimistic(
      () => this.sharedFamilyWeek.set(prev.filter((e) => e.id !== event.id)),
      () => this.sharedFamilyWeek.set(prev),
      this.api.deleteSharedWeekEvent(event.id),
      `Could not remove "${event.title}"`,
    );
    if (ok !== undefined) this.toast.show(`Removed "${event.title}"`);
  }

  // ---------------------------------------------------------------- Projects
  async refreshProjects(): Promise<void> {
    try {
      const list = await firstValueFrom(this.api.listProjects());
      this.projects.set(list);
    } catch (err) {
      this.toast.danger('Could not refresh projects', problemMessage(err));
    }
  }

  async createProject(payload: CreateProjectPayload): Promise<ProjectItem | undefined> {
    try {
      const created = await firstValueFrom(this.api.createProject(payload));
      this.projects.update((list) => [...list, created]);
      this.toast.show(`Added project "${created.name}"`);
      return created;
    } catch (err) {
      this.toast.danger('Could not add project', problemMessage(err));
      return undefined;
    }
  }

  async updateProject(id: string, payload: UpdateProjectPayload): Promise<ProjectItem | undefined> {
    try {
      const updated = await firstValueFrom(this.api.updateProject(id, payload));
      this.projects.update((list) => list.map((p) => (p.id === updated.id ? updated : p)));
      this.toast.show(`Updated "${updated.name}"`);
      return updated;
    } catch (err) {
      this.toast.danger('Could not update project', problemMessage(err));
      return undefined;
    }
  }

  async deleteProject(project: ProjectItem): Promise<boolean> {
    const prev = this.projects();
    this.projects.set(prev.filter((p) => p.id !== project.id));
    try {
      await firstValueFrom(this.api.deleteProject(project.id));
      this.toast.show(`Deleted "${project.name}"`);
      return true;
    } catch (err) {
      this.projects.set(prev);
      this.toast.danger(`Could not delete "${project.name}"`, problemMessage(err));
      return false;
    }
  }
}
