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
}
export interface Video {
  id: string;
  title: string;
  duration: string;
  domain: string;
  created: string;
  status: string;
  summary: string;
}
export interface Settings {
  theme: 'light' | 'dark';
  trustedFolders: string[];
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
