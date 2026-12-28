// Traces to: docs/detailed-designs/api-contract.md (L2-041)
export type CardKind = 'quick-chat' | 'meetings' | 'approvals' | 'scheduled' | 'life-pulse' | 'agents' | 'metrics' | 'note';
export type AgentStatus = 'active' | 'in-meeting' | 'ready';
export type FileKind = 'doc' | 'image' | 'code' | 'data';

export interface Card {
  id: string;
  kind: CardKind;
  title: string;
  colSpan: number;
  noteBody?: string | null;
}
export interface Dashboard {
  id: string;
  name: string;
  cards: Card[];
}
export interface Meeting {
  id: string;
  title: string;
  time: string;
  participants: string[];
  leadAgentId: string;
  live: boolean;
  joinPrompt?: string | null;
  briefedAt?: string | null;
}
export interface Approval {
  id: string;
  agentName: string;
  meta: string;
  title: string;
  detail: string;
}
export interface ScheduledJob {
  id: string;
  title: string;
  agentName: string;
  cadence: string;
  paused: boolean;
  running: boolean;
}
export interface Task {
  id: string;
  text: string;
  done: boolean;
  due?: string | null;
}
export interface LifeArea {
  id: string;
  name: string;
  tagline: string;
  category: string;
  agentId: string;
  highlightLabel: string;
  highlightValue: string;
  nextMilestone: string;
  tasks: Task[];
  quickPrompts: string[];
  headlineMetric?: string;
  headlineNote?: string;
}
export interface LifeAreaEntry {
  id: string;
  areaId: string;
  category: string;
  title: string;
  subtitle: string;
  primaryMetric: string;
  secondaryMetric: string;
  numericValue: number;
  secondaryNumericValue: number;
  status: string;
  checked: boolean;
  detail: string;
  dateLabel: string;
}
export interface SharedFamilyWeekEvent {
  id: string;
  timeLabel: string;
  title: string;
  subtitle: string;
  category: 'lessons' | 'together';
  detail: string;
}
export interface NutritionDailyState {
  waterLiters: number;
  waterGoalLiters: number;
  proteinGoalGrams: number;
  calorieGoal: number;
}
export interface ProjectItem {
  id: string;
  name: string;
  gitHubUrl: string;
  localPath: string;
  category: string;
  description: string;
  position: number;
  hasViewer: boolean;
  openCount: number;
  inProgressCount: number;
  completedCount: number;
  totalCount: number;
  remainingEffortDays: number;
}
export interface ProjectIssueDependency {
  number: string;
  title: string;
  status: string;
  fileName?: string | null;
  resolved: boolean;
}
export interface ProjectIssue {
  projectId: string;
  projectName: string;
  number: string;
  fileName: string;
  title: string;
  status: 'open' | 'in-progress' | 'completed';
  statusLabel: string;
  type: string;
  journey: string;
  effortDays: number;
  dependsOn: string[];
  blockedBy: string[];
  dependencies: ProjectIssueDependency[];
  checkedCount: number;
  totalChecks: number;
  content: string;
}
export interface IssuesSummary {
  total: number;
  open: number;
  inProgress: number;
  completed: number;
  blocked: number;
  remainingEffortDays: number;
  indexedProjects: number;
  projectsWithViewer: number;
}
export interface ProjectIssuesResponse {
  project: ProjectItem;
  hasViewer: boolean;
  overviewMarkdown?: string | null;
  summary: IssuesSummary;
  issues: ProjectIssue[];
}
export interface AggregateIssuesResponse {
  summary: IssuesSummary;
  totalMatched: number;
  skip: number;
  take: number;
  issues: ProjectIssue[];
}
export interface ProjectDoc {
  projectId: string;
  path: string;
  title: string;
  content: string;
}
export interface CreateProjectPayload {
  id?: string;
  name: string;
  gitHubUrl: string;
  localPath?: string;
  category?: string;
  description?: string;
}
export interface UpdateProjectPayload {
  name?: string;
  gitHubUrl?: string;
  localPath?: string;
  category?: string;
  description?: string;
}
export interface FamilyMember {
  id: string;
  name: string;
  roleLabel: string;
  shortMeta: string;
  age?: number | null;
  initials: string;
  tint: string;
  agentId: string;
  highlightLabel: string;
  highlightValue: string;
  nextMilestone: string;
  tasks: Task[];
  quickPrompts: string[];
}
export interface Agent {
  id: string;
  name: string;
  specialty: string;
  domain: string;
  status: AgentStatus;
  bio: string;
  activity: string;
  capabilities: string[];
  initials: string;
  tint: string;
  custom: boolean;
}
export interface FileRef {
  id: string;
  name: string;
  size: number;
  sizeLabel: string;
  kind: FileKind;
}
export interface Message {
  id: string;
  sender: 'user' | 'agent';
  agentId?: string | null;
  text: string;
  time: string;
  files: FileRef[];
  folder?: string | null;
}
export interface Conversation {
  id: string;
  title: string;
  agentId: string;
  time: string;
  folder?: string | null;
  lifeArea?: string | null;
  updatedAt: string;
  messages: Message[];
}
export interface WorkspaceDocument {
  id: string;
  title: string;
  domain: string;
  agent: string;
  updated: string;
  type: string;
  excerpt: string;
  summary?: string;
  keyFacts?: string[];
  filePath?: string;
}
export interface VideoChapter {
  id: string;
  title: string;
  timeLabel: string;
  seconds: number;
}
export interface Video {
  id: string;
  title: string;
  duration: string;
  domain: string;
  created: string;
  status: string;
  summary: string;
  chapters?: VideoChapter[];
  lastChapterId?: string | null;
}
export interface Settings {
  theme: 'light' | 'dark';
  trustedFolders: string[];
}

export type KidId = 'olivia' | 'makayla';
export type BillingCycle = 'one-time' | 'bi-weekly' | 'monthly' | 'quarterly';
export type PaymentMethod = 'e-Transfer' | 'Cash' | 'Other';

export interface DueQPromo {
  paidMonthsCompleted: number;
  nextIsFreeMonth: boolean;
  summary: string;
}

export interface DueQRecurringRule {
  id: string;
  activity: string;
  provider: string;
  kids: KidId[];
  cycle: Exclude<BillingCycle, 'one-time'>;
  fullAmount: number;
  nextDebitDate: string;
  promoThreePlusOne?: DueQPromo | null;
}

export interface DueQLedgerEntry {
  id: string;
  kind: 'bill' | 'loan' | 'payment';
  seq: number;
  monthGroup: string;
  dateLabel: string;
  title: string;
  fullAmount?: number | null;
  partnerShare?: number | null;
  amount?: number | null;
  cycle?: BillingCycle | null;
  kids?: KidId[] | null;
  method?: PaymentMethod | null;
  promoNote?: string | null;
  settled?: boolean | null;
  note?: string | null;
}

export interface ComputedLedgerRow {
  entry: DueQLedgerEntry;
  delta: number;
  runningBalance: number;
}

export interface OggioOuting {
  id: string;
  title: string;
  venue: string;
  area: string;
  when: string;
  driveMinutes: number;
  priceLabel: string;
  isFree: boolean;
  score: string;
  confidence: string;
  whyItFits: string;
  agesLabel: string;
  listingUrl: string;
}

export interface OggioForecastDay {
  id: string;
  dateLabel: string;
  lessonContext: string;
  outing?: OggioOuting | null;
  quietNote?: string | null;
}

export interface VanessaWorkspace {
  balance: number;
  entries: DueQLedgerEntry[];
  rules: DueQRecurringRule[];
  todayOutings: OggioOuting[];
  weekForecast: OggioForecastDay[];
  browseOutings: OggioOuting[];
  savedOutingIds: string[];
}

export const KID_META: Record<KidId, { name: string; age: number; tint: string }> = {
  olivia: { name: 'Olivia', age: 10, tint: '#3D5A6C' },
  makayla: { name: 'Makayla', age: 6, tint: '#1E7A56' },
};

export const CYCLE_LABELS: Record<BillingCycle, string> = {
  'one-time': 'One-time',
  'bi-weekly': 'Bi-weekly',
  monthly: 'Monthly',
  quarterly: 'Every 3 mos',
};

export function computeRunningLedger(entries: DueQLedgerEntry[]): ComputedLedgerRow[] {
  const sorted = [...entries].sort((a, b) => a.seq - b.seq);
  let balance = 0;
  const computed = sorted.map((entry) => {
    const delta =
      entry.kind === 'bill'
        ? (entry.partnerShare ?? 0)
        : entry.kind === 'loan'
          ? (entry.amount ?? 0)
          : -Math.abs(entry.amount ?? 0);
    balance = Math.round((balance + delta) * 100) / 100;
    return { entry, delta, runningBalance: balance };
  });
  return computed.reverse();
}

export function formatCad(amount: number): string {
  return `$${Math.abs(amount).toFixed(2)}`;
}

export function formatBalanceCad(amount: number): string {
  return amount < 0 ? `−${formatCad(amount)}` : formatCad(amount);
}

export function formatSignedCad(delta: number): string {
  if (delta === 0) return '$0.00';
  return delta > 0 ? `+${formatCad(delta)}` : `−${formatCad(delta)}`;
}

export interface WorkspaceSnapshot {
  operator: { name: string; initials: string };
  settings: Settings;
  defaultDashboardId: string;
  dashboards: Dashboard[];
  meetings: Meeting[];
  approvals: Approval[];
  scheduledJobs: ScheduledJob[];
  telemetry: { label: string; value: string }[];
  lifeAreas: LifeArea[];
  familyMembers: FamilyMember[];
  agents: Agent[];
  conversations: Conversation[];
  conversationTotal: number;
  documents: WorkspaceDocument[];
  videos: Video[];
  vanessa?: VanessaWorkspace;
  lifeAreaEntries?: LifeAreaEntry[];
  sharedFamilyWeek?: SharedFamilyWeekEvent[];
  nutritionState?: NutritionDailyState;
  projects?: ProjectItem[];
}
export interface Page<T> {
  items: T[];
  total: number;
}

/** RFC 7807 problem details (with ASP.NET Core field errors). */
export interface Problem {
  title?: string;
  detail?: string;
  status?: number;
  errors?: Record<string, string[]>;
  correlationId?: string;
}
