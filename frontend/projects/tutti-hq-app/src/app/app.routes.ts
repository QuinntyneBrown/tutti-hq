import { Routes } from '@angular/router';

/**
 * Top-level workspace sections: Dashboard, Life Stack, Projects, Issues, Chat, Documents, Videos, Settings, Agents.
 * Legacy `/life-stack/projects*` URLs redirect cleanly to `/projects` and `/issues*`.
 * No sign-in, auth routes, or guards: `/` opens Dashboard directly for operator Quinntyne Brown.
 */
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  { path: 'dashboard', title: 'Dashboard · Tutti HQ', loadComponent: () => import('./features/dashboard/dashboard.page').then((m) => m.DashboardPage) },
  { path: 'projects', title: 'Projects · Tutti HQ', loadComponent: () => import('./features/life-stack/projects/projects.page').then((m) => m.ProjectsPage) },
  {
    path: 'projects/:projectId',
    title: 'Project · Tutti HQ',
    loadComponent: () => import('./features/life-stack/projects/project-detail.page').then((m) => m.ProjectDetailPage),
  },
  { path: 'issues', title: 'Issues · Tutti HQ', loadComponent: () => import('./features/life-stack/projects/issues-viewer.page').then((m) => m.IssuesViewerPage) },
  {
    path: 'issues/:projectId',
    title: 'Project Issues · Tutti HQ',
    loadComponent: () => import('./features/life-stack/projects/issues-viewer.page').then((m) => m.IssuesViewerPage),
  },
  { path: 'life-stack', title: 'Life Stack · Tutti HQ', loadComponent: () => import('./features/life-stack/life-stack.page').then((m) => m.LifeStackPage) },
  { path: 'life-stack/projects/issues/:projectId', redirectTo: '/issues/:projectId' },
  { path: 'life-stack/projects/issues', redirectTo: '/issues' },
  { path: 'life-stack/projects', redirectTo: '/projects' },
  {
    path: 'life-stack/wife-and-kids/:memberId',
    title: 'Wife and Kids · Tutti HQ',
    loadComponent: () => import('./features/life-stack/family-member.page').then((m) => m.FamilyMemberPage),
  },
  { path: 'life-stack/:areaId', title: 'Life Stack · Tutti HQ', loadComponent: () => import('./features/life-stack/life-area.page').then((m) => m.LifeAreaPage) },
  { path: 'chat', title: 'Chat · Tutti HQ', loadComponent: () => import('./features/chat/chat.page').then((m) => m.ChatPage) },
  { path: 'documents', title: 'Documents · Tutti HQ', loadComponent: () => import('./features/documents/documents.page').then((m) => m.DocumentsPage) },
  { path: 'videos', title: 'Videos · Tutti HQ', loadComponent: () => import('./features/videos/videos.page').then((m) => m.VideosPage) },
  { path: 'settings', title: 'Settings · Tutti HQ', loadComponent: () => import('./features/settings/settings.page').then((m) => m.SettingsPage) },
  { path: 'agents', title: 'Agents · Tutti HQ', loadComponent: () => import('./features/agents/agents.page').then((m) => m.AgentsPage) },
  { path: '**', redirectTo: 'dashboard' },
];
