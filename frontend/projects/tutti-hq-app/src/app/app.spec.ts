// Traces to: L2-004, L2-005, L2-006, L2-007, L2-030, L2-037, L2-043
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { routes } from './app.routes';
import { App } from './app';
import { WorkspaceStore } from './core/workspace-store';
import { TuttiToastService } from '@tutti/ui';

describe('App workspace shell (slice 005)', () => {
  let httpMock: HttpTestingController;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes, withComponentInputBinding()), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    httpMock.verify();
    TestBed.inject(TuttiToastService).toasts().forEach((t) => TestBed.inject(TuttiToastService).dismiss(t.id));
  });

  it('creates the workspace shell with direct operator entry and no auth routes (L2-043 AC1, L2-004 AC2-AC3)', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    httpMock.expectOne('/api/workspace').flush({
      operator: { name: 'Quinntyne Brown' },
      settings: { theme: 'light', trustedFolders: [] },
      dashboards: [{ id: 'd1', name: 'Daily HQ', cards: [] }],
      defaultDashboardId: 'd1',
      meetings: [],
      approvals: [],
      scheduledJobs: [],
      telemetry: [],
      lifeAreas: [],
      familyMembers: [],
      agents: [],
      conversations: [],
      conversationTotal: 0,
      documents: [],
      videos: [],
    });
    const paths = routes.map((r) => r.path ?? '');
    for (const forbidden of ['login', 'signin', 'sign-in', 'register', 'signup', 'forgot-password', 'auth']) {
      expect(paths.some((p) => p.includes(forbidden))).toBe(false);
    }
    const el = fixture.nativeElement as HTMLElement;
    const avatar = el.querySelector('.hq-user-avatar');
    expect(avatar?.textContent?.trim()).toBe('QB');
    expect(avatar?.getAttribute('aria-label')).toBe('Quinntyne Brown');
    expect(el.querySelector('a.skip-link')).toBeTruthy();
  });

  it('returns to Dashboard default when TuttiHqLockup home button is clicked (L2-004 AC1)', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    httpMock.expectOne('/api/workspace').flush({
      operator: { name: 'Quinntyne Brown' },
      settings: { theme: 'light', trustedFolders: [] },
      dashboards: [
        { id: 'd1', name: 'Daily HQ', cards: [] },
        { id: 'd2', name: 'Consulting Command', cards: [] },
      ],
      defaultDashboardId: 'd1',
      meetings: [],
      approvals: [],
      scheduledJobs: [],
      telemetry: [],
      lifeAreas: [{ id: 'wife-and-kids', name: 'Wife and Kids', tasks: [] }],
      familyMembers: [{ id: 'vanessa-brown', name: 'Vanessa Brown', shortMeta: 'Wife', tasks: [] }],
      agents: [],
      conversations: [],
      conversationTotal: 0,
      documents: [],
      videos: [],
    });
    await fixture.whenStable();

    const store = TestBed.inject(WorkspaceStore);
    store.selectDashboard('d2');
    await router.navigate(['/life-stack/wife-and-kids/vanessa-brown']);
    fixture.detectChanges();

    (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('.hq-brand')?.click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(router.url).toBe('/dashboard');
    expect(store.activeDashboardId()).toBe('d1');
  });

  it('renders error state with Retry button when GET /api/workspace returns HTTP 500 (L2-037 AC2)', async () => {
    const fixture = TestBed.createComponent(App);
    await router.navigate(['/dashboard']);
    fixture.detectChanges();

    const req = httpMock.expectOne('/api/workspace');
    req.flush({ title: 'Server error', detail: 'Temporary workspace outage' }, { status: 500, statusText: 'Internal Server Error' });
    await fixture.whenStable();
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const errorBox = el.querySelector('[data-testid="state-error"]');
    expect(errorBox).toBeTruthy();
    expect(errorBox?.getAttribute('role')).toBe('alert');
    const retryBtn = errorBox?.querySelector<HTMLButtonElement>('button');
    expect(retryBtn).toBeTruthy();

    retryBtn!.click();
    fixture.detectChanges();
    httpMock.expectOne('/api/workspace').flush({
      operator: { name: 'Quinntyne Brown' },
      settings: { theme: 'light', trustedFolders: [] },
      dashboards: [{ id: 'd1', name: 'Daily HQ', cards: [] }],
      defaultDashboardId: 'd1',
      meetings: [],
      approvals: [],
      scheduledJobs: [],
      telemetry: [],
      lifeAreas: [],
      familyMembers: [],
      agents: [],
      conversations: [],
      conversationTotal: 0,
      documents: [],
      videos: [],
    });
    await fixture.whenStable();
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="state-error"]')).toBeFalsy();
  });

  it('rolls back optimistic mutation and dispatches danger toast on API failure (L2-037 AC3)', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    httpMock.expectOne('/api/workspace').flush({
      operator: { name: 'Quinntyne Brown' },
      settings: { theme: 'light', trustedFolders: [] },
      dashboards: [{ id: 'd1', name: 'Daily HQ', cards: [] }],
      defaultDashboardId: 'd1',
      meetings: [],
      approvals: [],
      scheduledJobs: [],
      telemetry: [],
      lifeAreas: [],
      familyMembers: [],
      agents: [],
      conversations: [],
      conversationTotal: 0,
      documents: [],
      videos: [],
    });
    await fixture.whenStable();

    const store = TestBed.inject(WorkspaceStore);
    const toasts = TestBed.inject(TuttiToastService);
    const promise = store.renameDashboard('d1', 'Should Rollback');
    expect(store.dashboards()[0].name).toBe('Should Rollback');

    httpMock.expectOne('/api/dashboards/d1').flush({ title: 'Write failed' }, { status: 500, statusText: 'Error' });
    await promise;

    expect(store.dashboards()[0].name).toBe('Daily HQ');
    expect(toasts.toasts().some((t) => t.tone === 'danger')).toBe(true);
  });
});
