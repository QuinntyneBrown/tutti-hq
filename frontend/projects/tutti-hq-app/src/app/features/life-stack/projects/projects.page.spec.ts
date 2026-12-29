// Traces to: L2-050, L2-051
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TuttiThemeService, TuttiToastService } from '@tutti/ui';
import { of } from 'rxjs';
import { ProjectItem } from '../../../core/models';
import { activeNavId, buildNav } from '../../../core/nav';
import { WorkspaceApi } from '../../../core/workspace-api';
import { WorkspaceStore } from '../../../core/workspace-store';
import { ProjectsPage } from './projects.page';

const SAMPLE_PROJECTS: ProjectItem[] = [
  {
    id: 'tutti-hq',
    name: 'Tutti HQ',
    gitHubUrl: 'https://github.com/QuinntyneBrown/tutti-hq',
    localPath: '/Users/quinntynebrown/projects/tutti-hq',
    category: 'Tutti',
    description: 'Personal Life Stack workspace.',
    position: 0,
    hasViewer: true,
    openCount: 3,
    inProgressCount: 1,
    completedCount: 44,
    totalCount: 48,
    remainingEffortDays: 3,
  },
  {
    id: 'christian-fitness',
    name: 'Christian Fitness',
    gitHubUrl: 'https://github.com/QuinntyneBrown/christian-fitness',
    localPath: '/Users/quinntynebrown/projects/christian-fitness',
    category: 'Community',
    description: 'Faith-centered fitness app.',
    position: 1,
    hasViewer: false,
    openCount: 0,
    inProgressCount: 0,
    completedCount: 0,
    totalCount: 0,
    remainingEffortDays: 0,
  },
];

describe('ProjectsPage and 4-level nav helper (Slice 048)', () => {
  function setup() {
    const apiMock = {
      createProject: vi.fn((payload: { name: string; gitHubUrl: string; category?: string; description?: string; localPath?: string }) =>
        of<ProjectItem>({
          id: 'demo-repo',
          name: payload.name,
          gitHubUrl: payload.gitHubUrl,
          localPath: payload.localPath ?? '',
          category: payload.category ?? 'Open Source',
          description: payload.description ?? '',
          position: 2,
          hasViewer: false,
          openCount: 0,
          inProgressCount: 0,
          completedCount: 0,
          totalCount: 0,
          remainingEffortDays: 0,
        }),
      ),
      deleteProject: vi.fn(() => of(void 0)),
    };

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        TuttiThemeService,
        TuttiToastService,
        WorkspaceStore,
        { provide: WorkspaceApi, useValue: apiMock },
      ],
    });

    const store = TestBed.inject(WorkspaceStore);
    store.projects.set([...SAMPLE_PROJECTS]);
    store.status.set('ready');
    return { store, apiMock };
  }

  it('places Life Stack, Projects, and Issues as top-level siblings with matching project children', () => {
    const nav = buildNav(
      [{ id: 'wife-and-kids', name: 'Wife and Kids', tagline: '', category: 'Family', agentId: 'clara', highlightLabel: '', highlightValue: '', nextMilestone: '', tasks: [], quickPrompts: [] }],
      [],
      SAMPLE_PROJECTS,
    );
    expect(nav.map((n) => n.id)).toEqual([
      'dashboard',
      'life-stack',
      'projects',
      'issues',
      'chat',
      'documents',
      'videos',
      'settings',
      'agents',
    ]);
    const projects = nav.find((n) => n.id === 'projects');
    const issues = nav.find((n) => n.id === 'issues');
    expect(projects?.children?.map((c) => c.label)).toEqual(['Tutti HQ', 'Christian Fitness']);
    expect(projects?.children?.map((c) => c.link)).toEqual(['/projects/tutti-hq', '/projects/christian-fitness']);
    expect(issues?.children?.map((c) => c.label)).toEqual(['Tutti HQ', 'Christian Fitness']);
    expect(issues?.children?.map((c) => c.link)).toEqual(['/issues/tutti-hq', '/issues/christian-fitness']);
    expect(activeNavId('/projects')).toBe('projects');
    expect(activeNavId('/projects/tutti-hq')).toBe('project:tutti-hq');
    expect(activeNavId('/issues')).toBe('issues');
    expect(activeNavId('/issues/tutti-hq')).toBe('project-issues:tutti-hq');
  });

  it('renders projects list, viewer status, GitHub links, and creates a new project with zero inline SVG', async () => {
    const { apiMock } = setup();
    const fixture = TestBed.createComponent(ProjectsPage);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const rows = el.querySelectorAll('[data-testid="project-row"]');
    expect(rows.length).toBe(2);
    expect(el.textContent).toContain('4 open · 44 done');
    expect(el.textContent).toContain('No issues viewer yet');
    expect(el.querySelectorAll('a a, a button, button a, button button').length).toBe(0);

    // Zero inline SVG outside tutti-icon
    const inlineSvgs = Array.from(el.querySelectorAll('svg')).filter((s) => !s.closest('tutti-icon'));
    expect(inlineSvgs.length).toBe(0);

    // Open create form, submit invalid URL -> inline error
    el.querySelector<HTMLButtonElement>('[data-testid="add-project-btn"]')!.click();
    fixture.detectChanges();
    const nameInput = el.querySelector<HTMLInputElement>('#proj-name')!;
    const urlInput = el.querySelector<HTMLInputElement>('#proj-url')!;
    nameInput.value = 'Demo Repo';
    nameInput.dispatchEvent(new Event('input'));
    urlInput.value = 'http://insecure.example.com';
    urlInput.dispatchEvent(new Event('input'));
    el.querySelector<HTMLFormElement>('[data-testid="project-form"]')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
    expect(el.textContent).toContain('valid https:// GitHub URL');

    // Submit valid HTTPS URL
    urlInput.value = 'https://github.com/QuinntyneBrown/demo-repo';
    urlInput.dispatchEvent(new Event('input'));
    el.querySelector<HTMLFormElement>('[data-testid="project-form"]')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    fixture.detectChanges();

    expect(apiMock.createProject).toHaveBeenCalledTimes(1);
    expect(el.querySelectorAll('[data-testid="project-row"]').length).toBe(3);
  });
});
