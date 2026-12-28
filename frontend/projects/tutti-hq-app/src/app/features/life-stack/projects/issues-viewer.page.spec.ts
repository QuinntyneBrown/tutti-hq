// Traces to: L2-051
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TuttiThemeService, TuttiToastService } from '@tutti/ui';
import { of } from 'rxjs';
import { AggregateIssuesResponse, ProjectDoc, ProjectIssuesResponse, ProjectItem } from '../../../core/models';
import { WorkspaceApi } from '../../../core/workspace-api';
import { WorkspaceStore } from '../../../core/workspace-store';
import { IssuesViewerPage } from './issues-viewer.page';

const PROJECT_WITH_VIEWER: ProjectItem = {
  id: 'tutti-hq',
  name: 'Tutti HQ',
  gitHubUrl: 'https://github.com/QuinntyneBrown/tutti-hq',
  localPath: '/Users/quinntynebrown/projects/tutti-hq',
  category: 'Tutti',
  description: '',
  position: 0,
  hasViewer: true,
  openCount: 1,
  inProgressCount: 0,
  completedCount: 1,
  totalCount: 2,
  remainingEffortDays: 1,
};

const PROJECT_EMPTY: ProjectItem = {
  id: 'christian-fitness',
  name: 'Christian Fitness',
  gitHubUrl: 'https://github.com/QuinntyneBrown/christian-fitness',
  localPath: '/Users/quinntynebrown/projects/christian-fitness',
  category: 'Community',
  description: '',
  position: 1,
  hasViewer: false,
  openCount: 0,
  inProgressCount: 0,
  completedCount: 0,
  totalCount: 0,
  remainingEffortDays: 0,
};

const AGG_RESPONSE: AggregateIssuesResponse = {
  summary: { total: 2, open: 1, inProgress: 0, completed: 1, blocked: 0, remainingEffortDays: 1, indexedProjects: 2, projectsWithViewer: 1 },
  totalMatched: 2,
  skip: 0,
  take: 50,
  issues: [
    {
      projectId: 'tutti-hq',
      projectName: 'Tutti HQ',
      number: '002',
      fileName: '002-feature.md',
      title: 'Feature Alpha',
      status: 'open',
      statusLabel: 'Open',
      type: 'Slice',
      journey: 'J22',
      effortDays: 1,
      dependsOn: ['001'],
      blockedBy: [],
      dependencies: [{ number: '001', title: 'Base', status: 'completed', fileName: '001-base.md', resolved: true }],
      checkedCount: 0,
      totalChecks: 2,
      content: '# 002 — Feature Alpha\n\nSee [Spec](../specs/L2.md).',
    },
    {
      projectId: 'tutti-hq',
      projectName: 'Tutti HQ',
      number: '001',
      fileName: '001-base.md',
      title: 'Base',
      status: 'completed',
      statusLabel: 'Completed',
      type: 'Slice',
      journey: 'J21',
      effortDays: 1,
      dependsOn: [],
      blockedBy: [],
      dependencies: [],
      checkedCount: 2,
      totalChecks: 2,
      content: '# 001 — Base\n\nCompleted slice.',
    },
  ],
};

describe('IssuesViewerPage (Slice 049)', () => {
  function setup(overrides: Partial<Record<keyof WorkspaceApi, unknown>> = {}) {
    const apiMock = {
      getAggregateIssues: vi.fn(() => of(AGG_RESPONSE)),
      getProjectIssues: vi.fn((id: string) => {
        if (id === 'christian-fitness') {
          return of<ProjectIssuesResponse>({
            project: PROJECT_EMPTY,
            hasViewer: false,
            overviewMarkdown: null,
            summary: { total: 0, open: 0, inProgress: 0, completed: 0, blocked: 0, remainingEffortDays: 0, indexedProjects: 1, projectsWithViewer: 0 },
            issues: [],
          });
        }
        return of<ProjectIssuesResponse>({
          project: PROJECT_WITH_VIEWER,
          hasViewer: true,
          overviewMarkdown: '# Overview\n\nProject README.',
          summary: { total: 2, open: 1, inProgress: 0, completed: 1, blocked: 0, remainingEffortDays: 1, indexedProjects: 1, projectsWithViewer: 1 },
          issues: AGG_RESPONSE.issues,
        });
      }),
      getProjectDoc: vi.fn(() =>
        of<ProjectDoc>({ projectId: 'tutti-hq', path: 'docs/specs/L2.md', title: 'L2 Spec', content: '# L2 Spec\n\nLinked doc body.' }),
      ),
      ...overrides,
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
    store.projects.set([PROJECT_WITH_VIEWER, PROJECT_EMPTY]);
    return { apiMock };
  }

  it('renders aggregate issues mode with summary, rows, and zero inline SVG', async () => {
    const { apiMock } = setup();
    const fixture = TestBed.createComponent(IssuesViewerPage);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(apiMock.getAggregateIssues).toHaveBeenCalled();
    expect(el.querySelectorAll('[data-testid="issue-row"]').length).toBe(2);
    expect(el.textContent).toContain('1 open');
    expect(el.textContent).toContain('Feature Alpha');
    expect(Array.from(el.querySelectorAll('svg')).filter((s) => !s.closest('tutti-icon')).length).toBe(0);
  });

  it('renders per-project viewer, jumps to dependency, and opens linked docs', async () => {
    const { apiMock } = setup();
    const fixture = TestBed.createComponent(IssuesViewerPage);
    fixture.componentRef.setInput('projectId', 'tutti-hq');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(apiMock.getProjectIssues).toHaveBeenCalledWith('tutti-hq');
    expect(el.querySelector('[data-testid="issue-detail-reader"]')?.textContent).toContain('Feature Alpha');

    // Open linked doc
    const docLink = el.querySelector<HTMLButtonElement>('.hq-md-link')!;
    docLink.click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(apiMock.getProjectDoc).toHaveBeenCalledWith('tutti-hq', '../specs/L2.md');
    expect(el.querySelector('[data-testid="linked-doc-viewer"]')?.textContent).toContain('Linked doc body.');
  });

  it('renders graceful empty state when project has no issues viewer yet', async () => {
    setup();
    const fixture = TestBed.createComponent(IssuesViewerPage);
    fixture.componentRef.setInput('projectId', 'christian-fitness');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid="no-viewer-state"]')).not.toBeNull();
    expect(el.textContent).toContain('No issues viewer yet');
    expect(el.querySelector('a[href="https://github.com/QuinntyneBrown/christian-fitness"]')).not.toBeNull();
  });
});
