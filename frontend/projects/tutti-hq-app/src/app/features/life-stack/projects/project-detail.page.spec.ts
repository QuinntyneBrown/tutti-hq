// Traces to: L2-050, L2-051
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { TuttiThemeService, TuttiToastService } from '@tutti/ui';
import { of } from 'rxjs';
import { ProjectIssuesResponse, ProjectItem } from '../../../core/models';
import { WorkspaceApi } from '../../../core/workspace-api';
import { WorkspaceStore } from '../../../core/workspace-store';
import { ProjectDetailPage } from './project-detail.page';

const SAMPLE_WITH_VIEWER: ProjectItem = {
  id: 'tutti-hq',
  name: 'Tutti HQ',
  gitHubUrl: 'https://github.com/QuinntyneBrown/tutti-hq',
  localPath: '/Users/quinntynebrown/projects/tutti-hq',
  category: 'Tutti',
  description: 'Personal Life Stack workspace.',
  position: 0,
  hasViewer: true,
  openCount: 2,
  inProgressCount: 0,
  completedCount: 50,
  totalCount: 52,
  remainingEffortDays: 1,
};

const SAMPLE_NO_VIEWER: ProjectItem = {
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
};

describe('ProjectDetailPage (Slice 051)', () => {
  function setup() {
    const apiMock = {
      getProjectIssues: vi.fn((id: string) =>
        of<ProjectIssuesResponse>({
          project: id === 'christian-fitness' ? SAMPLE_NO_VIEWER : SAMPLE_WITH_VIEWER,
          hasViewer: id !== 'christian-fitness',
          overviewMarkdown: id === 'christian-fitness' ? null : '# Tutti HQ Overview\n\nWelcome to HQ.',
          summary: { total: 52, open: 2, inProgress: 0, completed: 50, blocked: 0, remainingEffortDays: 1, indexedProjects: 1, projectsWithViewer: 1 },
          issues: [],
        }),
      ),
      updateProject: vi.fn((id: string, patch: Partial<ProjectItem>) => of<ProjectItem>({ ...SAMPLE_WITH_VIEWER, ...patch, id })),
      deleteProject: vi.fn(() => of(void 0)),
    };

    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'projects', component: ProjectDetailPage }]),
        TuttiThemeService,
        TuttiToastService,
        WorkspaceStore,
        { provide: WorkspaceApi, useValue: apiMock },
      ],
    });

    const store = TestBed.inject(WorkspaceStore);
    const router = TestBed.inject(Router);
    store.projects.set([SAMPLE_WITH_VIEWER, SAMPLE_NO_VIEWER]);
    store.status.set('ready');
    return { store, router, apiMock };
  }

  it('renders project metadata, README overview, edit save, and zero inline SVG', async () => {
    const { apiMock } = setup();
    const fixture = TestBed.createComponent(ProjectDetailPage);
    fixture.componentRef.setInput('projectId', 'tutti-hq');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('h1')?.textContent?.trim()).toBe('Tutti HQ');
    expect(el.querySelector('[data-testid="project-open-issues-link"]')?.getAttribute('href')).toBe('/issues/tutti-hq');
    expect(el.querySelector('[data-testid="project-overview"]')?.textContent).toContain('Welcome to HQ.');
    expect(Array.from(el.querySelectorAll('svg')).filter((s) => !s.closest('tutti-icon')).length).toBe(0);

    el.querySelector<HTMLButtonElement>('[data-testid="project-edit-btn"]')!.click();
    fixture.detectChanges();
    const nameInput = el.querySelector<HTMLInputElement>('#pd-name')!;
    nameInput.value = 'Tutti HQ Core';
    nameInput.dispatchEvent(new Event('input'));
    el.querySelector<HTMLFormElement>('[data-testid="project-edit-form"]')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    fixture.detectChanges();

    expect(apiMock.updateProject).toHaveBeenCalledWith('tutti-hq', expect.objectContaining({ name: 'Tutti HQ Core' }));
  });

  it('shows no-viewer notice when project lacks an issues viewer and deletes back to /projects', async () => {
    const { router, apiMock } = setup();
    const navSpy = vi.spyOn(router, 'navigate');
    const fixture = TestBed.createComponent(ProjectDetailPage);
    fixture.componentRef.setInput('projectId', 'christian-fitness');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid="project-no-viewer-notice"]')).not.toBeNull();

    el.querySelector<HTMLButtonElement>('[data-testid="project-delete-btn"]')!.click();
    fixture.detectChanges();
    const confirmBtn = el.querySelector<HTMLButtonElement>('.dialog .btn--danger')!;
    confirmBtn.click();
    await fixture.whenStable();

    expect(apiMock.deleteProject).toHaveBeenCalledWith('christian-fitness');
    await vi.waitFor(() => {
      expect(navSpy).toHaveBeenCalledWith(['/projects']);
    });
  });
});
