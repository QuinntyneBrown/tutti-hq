import { TuttiIconName, TuttiNavItem } from '@tutti/ui';
import { FamilyMember, LifeArea, ProjectItem } from './models';

export const LIFE_AREA_ICONS: Record<string, TuttiIconName> = {
  'wife-and-kids': 'heart',
  projects: 'git-branch',
  photography: 'camera',
  'software-consulting': 'code',
  health: 'activity',
  nutrition: 'apple',
  shopping: 'bag',
  'finance-and-saving': 'wallet',
};

export const LIFE_AREA_ORDER = [
  'wife-and-kids',
  'projects',
  'photography',
  'software-consulting',
  'health',
  'nutrition',
  'shopping',
  'finance-and-saving',
];

/** Member tint token suffix ("vanessa-brown" → "vanessa"). */
export function memberTone(memberId: string): string {
  return memberId.split('-')[0];
}

export function memberLink(memberId: string): string {
  return `/life-stack/wife-and-kids/${memberId}`;
}

/**
 * The seven top-level Magic Patterns sections in fixed order with nested hierarchies:
 * - Life Stack → Wife and Kids → Family members
 * - Life Stack → Projects → Issues → Projects (4-level collapsible nav, L2-051)
 */
export function buildNav(areas: LifeArea[], members: FamilyMember[], projects: ProjectItem[] = []): TuttiNavItem[] {
  const memberItems: TuttiNavItem[] = members.map((m) => ({
    id: `member:${m.id}`,
    label: m.name,
    link: memberLink(m.id),
    meta: m.shortMeta,
    dot: memberTone(m.id),
  }));

  const projectIssueChildren: TuttiNavItem[] = projects.map((p) => ({
    id: `project-issues:${p.id}`,
    label: p.name,
    link: `/life-stack/projects/issues/${p.id}`,
    meta: p.hasViewer ? String(p.openCount + p.inProgressCount) : '—',
  }));

  const projectsChildren: TuttiNavItem[] = [
    {
      id: 'issues:projects',
      label: 'Issues',
      link: '/life-stack/projects/issues',
      icon: 'list-checks',
      collapsedByDefault: true,
      children: projectIssueChildren.length > 0 ? projectIssueChildren : undefined,
    },
  ];

  const areaItems: TuttiNavItem[] = areas.map((a) => ({
    id: `area:${a.id}`,
    label: a.name,
    link: `/life-stack/${a.id}`,
    icon: LIFE_AREA_ICONS[a.id] ?? 'layers',
    children:
      a.id === 'wife-and-kids'
        ? memberItems
        : a.id === 'projects'
          ? projectsChildren
          : undefined,
  }));

  return [
    { id: 'dashboard', label: 'Dashboard', link: '/dashboard', icon: 'dashboard' },
    { id: 'life-stack', label: 'Life Stack', link: '/life-stack', icon: 'layers', children: areaItems },
    { id: 'chat', label: 'Chat', link: '/chat', icon: 'chat' },
    { id: 'documents', label: 'Documents', link: '/documents', icon: 'file' },
    { id: 'videos', label: 'Videos', link: '/videos', icon: 'video' },
    { id: 'settings', label: 'Settings', link: '/settings', icon: 'settings' },
    { id: 'agents', label: 'Agents', link: '/agents', icon: 'bot' },
  ];
}

/** Map a router URL to the single active rail destination id. */
export function activeNavId(url: string): string {
  const path = url.split('?')[0].split('#')[0];
  const parts = path.split('/').filter(Boolean);
  if (parts[0] === 'life-stack') {
    if (parts[1] === 'wife-and-kids' && parts[2]) return `member:${parts[2]}`;
    if (parts[1] === 'projects') {
      if (parts[2] === 'issues' && parts[3]) return `project-issues:${parts[3]}`;
      if (parts[2] === 'issues') return 'issues:projects';
      return 'area:projects';
    }
    if (parts[1]) return `area:${parts[1]}`;
    return 'life-stack';
  }
  return parts[0] ?? 'dashboard';
}
