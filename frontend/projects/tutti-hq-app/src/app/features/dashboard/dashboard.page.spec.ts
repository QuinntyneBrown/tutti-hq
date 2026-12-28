// Traces to: L2-008, L2-009, L2-010, L2-032, L2-037
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TuttiToastHostComponent, TuttiToastService } from '@tutti/ui';
import { Dashboard, WorkspaceSnapshot } from '../../core/models';
import { WorkspaceStore } from '../../core/workspace-store';
import { DashboardPage } from './dashboard.page';

const SEEDED_DASHBOARDS: Dashboard[] = [
  { id: 'dash-hq', name: 'Daily HQ', cards: [{ id: 'c1', kind: 'quick-chat', title: 'Ask Tutti Bot', colSpan: 12 }] },
  { id: 'dash-consulting', name: 'Consulting Command', cards: [{ id: 'c2', kind: 'metrics', title: 'Telemetry', colSpan: 12 }] },
  { id: 'dash-photo', name: 'Photo Side Hustle', cards: [{ id: 'c3', kind: 'note', title: 'Studio focus', colSpan: 6, noteBody: '' }] },
];

function snapshot(dashboards: Dashboard[] = SEEDED_DASHBOARDS, defaultDashboardId = 'dash-hq'): WorkspaceSnapshot {
  return {
    operator: { name: 'Quinntyne Brown', initials: 'QB' },
    settings: { theme: 'light', trustedFolders: [] },
    defaultDashboardId,
    dashboards,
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
  };
}

describe('DashboardPage — named dashboards (slice 009)', () => {
  let fixture: ComponentFixture<DashboardPage>;
  let toastFixture: ComponentFixture<TuttiToastHostComponent>;
  let http: HttpTestingController;
  let store: WorkspaceStore;
  let toasts: TuttiToastService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardPage, TuttiToastHostComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    store = TestBed.inject(WorkspaceStore);
    toasts = TestBed.inject(TuttiToastService);

    fixture = TestBed.createComponent(DashboardPage);
    toastFixture = TestBed.createComponent(TuttiToastHostComponent);
  });

  afterEach(() => {
    toasts.toasts().forEach((t) => toasts.dismiss(t.id));
    http.verify();
  });

  async function hydrate(dashboards: Dashboard[] = SEEDED_DASHBOARDS, defaultId = 'dash-hq'): Promise<void> {
    const loadPromise = store.load();
    http.expectOne('/api/workspace').flush(snapshot(dashboards, defaultId));
    await loadPromise;
    fixture.detectChanges();
    toastFixture.detectChanges();
  }

  function el(): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  function openMenu(): void {
    const btn = el().querySelector<HTMLButtonElement>('button[aria-label="Dashboard options"]');
    expect(btn).toBeTruthy();
    btn!.click();
    fixture.detectChanges();
  }

  it('selects Daily HQ with the filled Signal star on initial load (L2-008 AC1)', async () => {
    await hydrate();
    const tabs = Array.from(el().querySelectorAll<HTMLButtonElement>('[role="tab"]'));
    expect(tabs.map((t) => t.getAttribute('data-id'))).toEqual(['dash-hq', 'dash-consulting', 'dash-photo']);
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');
    expect(tabs[0].querySelector('svg.hq-star')).toBeTruthy();
    expect(tabs[1].querySelector('svg.hq-star')).toBeNull();
    expect(el().querySelector('h1.hq-dash-title')?.textContent?.trim()).toBe('Daily HQ');
  });

  it('sets Consulting Command as default via overflow menu and shows non-clickable indicator when already default (L2-008 AC2, AC3)', async () => {
    await hydrate();
    openMenu();
    const defaultIndicator = el().querySelector('[role="menuitem"][aria-disabled="true"]');
    expect(defaultIndicator?.textContent?.trim()).toContain('Default dashboard');
    expect(defaultIndicator?.tagName).toBe('DIV');

    // Switch to Consulting Command and promote it to default
    el().querySelector<HTMLButtonElement>('[role="tab"][data-id="dash-consulting"]')!.click();
    fixture.detectChanges();
    // Close then reopen menu for the newly selected dashboard
    document.body.click();
    fixture.detectChanges();
    openMenu();

    const setDefaultBtn = Array.from(el().querySelectorAll<HTMLButtonElement>('button[role="menuitem"]')).find((b) =>
      b.textContent?.includes('Set as default'),
    );
    expect(setDefaultBtn).toBeTruthy();
    setDefaultBtn!.click();

    const req = http.expectOne('/api/dashboards/dash-consulting/default');
    expect(req.request.method).toBe('PUT');
    req.flush({ defaultDashboardId: 'dash-consulting' });
    await fixture.whenStable();
    fixture.detectChanges();
    toastFixture.detectChanges();

    expect(store.defaultDashboardId()).toBe('dash-consulting');
    expect(el().querySelector('[role="tab"][data-id="dash-consulting"] svg.hq-star')).toBeTruthy();
    expect(toasts.toasts().some((t) => t.title === 'Default dashboard set to "Consulting Command"')).toBe(true);
  });

  it('creates a new dashboard with three starter cards, activates Edit mode, and closes cleanly on Cancel (L2-009 AC1, AC3)', async () => {
    await hydrate();
    el().querySelector<HTMLButtonElement>('button[aria-label="New dashboard"]')!.click();
    fixture.detectChanges();

    // Cancel closes cleanly
    const cancelBtn = Array.from(el().querySelectorAll<HTMLButtonElement>('.hq-inline-form button')).find((b) =>
      b.textContent?.includes('Cancel'),
    );
    cancelBtn!.click();
    fixture.detectChanges();
    expect(el().querySelector('#new-dashboard-name')).toBeNull();

    // Open again and submit "Q1 Planning"
    el().querySelector<HTMLButtonElement>('button[aria-label="New dashboard"]')!.click();
    fixture.detectChanges();
    const input = el().querySelector<HTMLInputElement>('#new-dashboard-name')!;
    input.value = 'Q1 Planning';
    input.dispatchEvent(new Event('input'));
    el().querySelector<HTMLFormElement>('.hq-inline-form')!.dispatchEvent(new Event('submit'));

    const req = http.expectOne('/api/dashboards');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ name: 'Q1 Planning' });
    req.flush({
      id: 'dash-q1',
      name: 'Q1 Planning',
      cards: [
        { id: 'nc1', kind: 'quick-chat', title: 'Ask Tutti Bot', colSpan: 12 },
        { id: 'nc2', kind: 'note', title: 'Q1 Planning', colSpan: 6, noteBody: '' },
        { id: 'nc3', kind: 'agents', title: 'Agents', colSpan: 6 },
      ],
    });

    await fixture.whenStable();
    fixture.detectChanges();
    toastFixture.detectChanges();

    expect(store.activeDashboardId()).toBe('dash-q1');
    expect(store.editMode()).toBe(true);
    expect(store.activeDashboard()?.cards.map((c) => [c.title, c.colSpan])).toEqual([
      ['Ask Tutti Bot', 12],
      ['Q1 Planning', 6],
      ['Agents', 6],
    ]);
    expect(toasts.toasts().some((t) => t.title === 'Created dashboard "Q1 Planning"')).toBe(true);
  });

  it('rejects empty, whitespace-only, and > 60-char names inline on create and rename (L2-009 AC2, L2-010 AC2, L2-032 AC3)', async () => {
    await hydrate();
    const invalidNames = ['', '   ', 'a'.repeat(61)];

    el().querySelector<HTMLButtonElement>('button[aria-label="New dashboard"]')!.click();
    fixture.detectChanges();
    for (const bad of invalidNames) {
      const input = el().querySelector<HTMLInputElement>('#new-dashboard-name')!;
      input.value = bad;
      input.dispatchEvent(new Event('input'));
      el().querySelector<HTMLFormElement>('.hq-inline-form')!.dispatchEvent(new Event('submit'));
      fixture.detectChanges();
      expect(input.getAttribute('aria-invalid')).toBe('true');
      expect(el().querySelector('#new-dashboard-err')?.textContent?.trim().length).toBeGreaterThan(0);
    }

    openMenu();
    Array.from(el().querySelectorAll<HTMLButtonElement>('button[role="menuitem"]'))
      .find((b) => b.textContent?.includes('Rename'))!
      .click();
    fixture.detectChanges();
    for (const bad of invalidNames) {
      const input = el().querySelector<HTMLInputElement>('#rename-dashboard')!;
      input.value = bad;
      input.dispatchEvent(new Event('input'));
      el().querySelector<HTMLFormElement>('.hq-rename')!.dispatchEvent(new Event('submit'));
      fixture.detectChanges();
      expect(input.getAttribute('aria-invalid')).toBe('true');
      expect(el().querySelector('#rename-dashboard-err')?.textContent?.trim().length).toBeGreaterThan(0);
    }
  });

  it('renames the active dashboard immediately and persists via PATCH (L2-010 AC1)', async () => {
    await hydrate();
    openMenu();
    Array.from(el().querySelectorAll<HTMLButtonElement>('button[role="menuitem"]'))
      .find((b) => b.textContent?.includes('Rename'))!
      .click();
    fixture.detectChanges();

    const input = el().querySelector<HTMLInputElement>('#rename-dashboard')!;
    input.value = 'Executive HQ';
    input.dispatchEvent(new Event('input'));
    el().querySelector<HTMLFormElement>('.hq-rename')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    expect(el().querySelector('h1.hq-dash-title')?.textContent?.trim()).toBe('Executive HQ');
    expect(el().querySelector('[role="tab"][data-id="dash-hq"]')?.textContent?.trim()).toContain('Executive HQ');

    const req = http.expectOne('/api/dashboards/dash-hq');
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ name: 'Executive HQ' });
    req.flush({ ...SEEDED_DASHBOARDS[0], name: 'Executive HQ' });
    await fixture.whenStable();
  });

  it('reassigns active and default when deleting default dashboard and omits Delete for the last remaining dashboard (L2-010 AC3, AC4)', async () => {
    await hydrate();
    openMenu();
    Array.from(el().querySelectorAll<HTMLButtonElement>('button[role="menuitem"]'))
      .find((b) => b.textContent?.includes('Delete'))!
      .click();
    fixture.detectChanges();

    el().querySelector<HTMLButtonElement>('.dialog button.btn--danger')!.click();
    const req = http.expectOne('/api/dashboards/dash-hq');
    expect(req.request.method).toBe('DELETE');
    req.flush({ defaultDashboardId: 'dash-consulting', dashboards: SEEDED_DASHBOARDS.slice(1) });
    await fixture.whenStable();
    fixture.detectChanges();
    toastFixture.detectChanges();

    expect(store.activeDashboardId()).toBe('dash-consulting');
    expect(store.defaultDashboardId()).toBe('dash-consulting');
    expect(toasts.toasts().some((t) => t.title === 'Deleted "Daily HQ"')).toBe(true);

    // When only one dashboard remains, Delete is omitted
    await hydrate([SEEDED_DASHBOARDS[2]], 'dash-photo');
    openMenu();
    const labels = Array.from(el().querySelectorAll<HTMLElement>('[role="menuitem"]')).map((n) => n.textContent?.trim() ?? '');
    expect(labels.some((l) => l.includes('Delete'))).toBe(false);
  });

  it('rolls back optimistic deletion and renders a danger toast (role="alert") on server error (L2-037 AC3)', async () => {
    await hydrate();
    openMenu();
    Array.from(el().querySelectorAll<HTMLButtonElement>('button[role="menuitem"]'))
      .find((b) => b.textContent?.includes('Delete'))!
      .click();
    fixture.detectChanges();

    el().querySelector<HTMLButtonElement>('.dialog button.btn--danger')!.click();
    const req = http.expectOne('/api/dashboards/dash-hq');
    req.flush({ title: 'Database write failed.' }, { status: 500, statusText: 'Internal Server Error' });
    await fixture.whenStable();
    fixture.detectChanges();
    toastFixture.detectChanges();

    expect(store.dashboards().length).toBe(3);
    expect(store.defaultDashboardId()).toBe('dash-hq');
    expect(store.activeDashboardId()).toBe('dash-hq');
    const alertToast = toastFixture.nativeElement.querySelector('[role="alert"].toast--danger');
    expect(alertToast).toBeTruthy();
  });
});
