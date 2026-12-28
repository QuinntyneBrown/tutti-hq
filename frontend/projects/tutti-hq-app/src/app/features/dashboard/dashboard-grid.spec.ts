// Traces to: L2-003, L2-011, L2-012, L2-013, L2-032
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TuttiToastService } from '@tutti/ui';
import { WorkspaceSnapshot } from '../../core/models';
import { WorkspaceStore } from '../../core/workspace-store';
import { DashboardPage } from './dashboard.page';

const DAILY_HQ_SNAPSHOT: WorkspaceSnapshot = {
  operator: { name: 'Quinntyne Brown', initials: 'QB' },
  settings: { theme: 'light', trustedFolders: ['C:\\projects\\tutti-hq'] },
  defaultDashboardId: 'dash-hq',
  dashboards: [
    {
      id: 'dash-hq',
      name: 'Daily HQ',
      cards: [
        { id: 'c-quick', kind: 'quick-chat', title: 'Ask Tutti Bot', colSpan: 12 },
        { id: 'c-meetings', kind: 'meetings', title: 'Meetings', colSpan: 7 },
        { id: 'c-approvals', kind: 'approvals', title: 'Needs your sign-off', colSpan: 5 },
        { id: 'c-scheduled', kind: 'scheduled', title: 'Scheduled work', colSpan: 7 },
        { id: 'c-life', kind: 'life-pulse', title: 'Life Stack pulse', colSpan: 5 },
      ],
    },
  ],
  meetings: [],
  approvals: [],
  scheduledJobs: [],
  telemetry: [
    { label: 'Consulting', value: '32.5 hrs' },
    { label: 'Photography', value: '3 shoots' },
    { label: 'Savings rate', value: '34.2%' },
  ],
  lifeAreas: [],
  familyMembers: [],
  agents: [],
  conversations: [],
  conversationTotal: 0,
  documents: [],
  videos: [],
};

describe('DashboardPage — Live/Edit 12-column grid, FAB templates and card menu (slice 010)', () => {
  let http: HttpTestingController;
  let store: WorkspaceStore;
  let toasts: TuttiToastService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardPage],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    store = TestBed.inject(WorkspaceStore);
    toasts = TestBed.inject(TuttiToastService);

    const loadPromise = store.load();
    http.expectOne('/api/workspace').flush(DAILY_HQ_SNAPSHOT);
    await loadPromise;
  });

  afterEach(() => {
    http.verify();
    toasts.toasts().forEach((t) => toasts.dismiss(t.id));
  });

  it('renders Daily HQ cards at spans 12/7/5/7/5 in Live mode with zero guides or dashed borders (L2-011 AC1, L2-003 AC3)', () => {
    const fixture = TestBed.createComponent(DashboardPage);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    const cards = Array.from(el.querySelectorAll('tutti-dashboard-card'));
    expect(cards.map((c) => c.getAttribute('data-col-span'))).toEqual(['12', '7', '5', '7', '5']);
    expect(el.querySelector('[data-testid="grid-guides"]')).toBeNull();
    expect(el.querySelector('.hq-card--edit')).toBeNull();
    expect(el.querySelector('.hq-drag-handle')).toBeNull();
    expect(el.querySelector('.hq-resize-handle')).toBeNull();
    expect(el.querySelectorAll('.hq-card__menu-btn').length).toBe(5);
  });

  it('renders 12 unnumbered guide columns, handles, and zero helper banners in Edit mode (L2-011 AC2, L2-003 AC1, AC2)', () => {
    const fixture = TestBed.createComponent(DashboardPage);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    const editBtn = Array.from(el.querySelectorAll('tutti-mode-toggle button')).find((b) => b.textContent?.trim() === 'Edit') as HTMLButtonElement;
    editBtn.click();
    fixture.detectChanges();

    const guides = el.querySelector('[data-testid="grid-guides"]')!;
    expect(guides).toBeTruthy();
    expect(guides.querySelectorAll('.hq-grid-guides__col').length).toBe(12);
    expect(guides.textContent?.trim()).toBe('');

    expect(el.querySelectorAll('.hq-card--edit').length).toBe(5);
    expect(el.querySelectorAll('.hq-drag-handle').length).toBe(5);
    expect(el.querySelectorAll('.hq-resize-handle').length).toBe(5);
    expect(el.textContent).not.toMatch(/12-col/i);
    expect(el.textContent).not.toMatch(/5 cards/i);
  });

  it('closes open card overflow menus and inline editors when switching back to Live mode (L2-011 AC3)', () => {
    const fixture = TestBed.createComponent(DashboardPage);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    const editBtn = Array.from(el.querySelectorAll('tutti-mode-toggle button')).find((b) => b.textContent?.trim() === 'Edit') as HTMLButtonElement;
    const liveBtn = Array.from(el.querySelectorAll('tutti-mode-toggle button')).find((b) => b.textContent?.trim() === 'Live') as HTMLButtonElement;
    editBtn.click();
    fixture.detectChanges();

    const menuTrigger = el.querySelector('.hq-card__menu-btn') as HTMLButtonElement;
    menuTrigger.click();
    fixture.detectChanges();
    expect(menuTrigger.getAttribute('aria-expanded')).toBe('true');

    liveBtn.click();
    fixture.detectChanges();

    expect(el.querySelector('[data-testid="grid-guides"]')).toBeNull();
    expect(menuTrigger.getAttribute('aria-expanded')).toBe('false');
    expect(el.querySelector('.hq-card [role="menu"]')).toBeNull();
  });

  it('opens the Signal FAB with all 8 card template menuitems and closes on outside click or Escape (L2-012 AC1, AC3)', () => {
    const fixture = TestBed.createComponent(DashboardPage);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    const fab = el.querySelector('button.hq-fab') as HTMLButtonElement;
    expect(fab.getAttribute('aria-expanded')).toBe('false');
    expect(fab.classList.contains('hq-fab--open')).toBe(false);

    fab.click();
    fixture.detectChanges();

    expect(fab.getAttribute('aria-expanded')).toBe('true');
    expect(fab.classList.contains('hq-fab--open')).toBe(true);
    const items = Array.from(el.querySelectorAll('.hq-fab-wrap [role="menuitem"]')).map((b) => b.textContent?.trim());
    expect(items).toEqual([
      'Ask Tutti Bot',
      'Meetings',
      'Approvals',
      'Scheduled work',
      'Life Stack',
      'Agents',
      'Telemetry',
      'Note',
    ]);

    document.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    fixture.detectChanges();
    expect(fab.getAttribute('aria-expanded')).toBe('false');

    fab.click();
    fixture.detectChanges();
    expect(fab.getAttribute('aria-expanded')).toBe('true');

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(fab.getAttribute('aria-expanded')).toBe('false');
  });

  it('appends a 4-column Note card from the FAB menu, persists via API, closes menu, and shows toast "Added Note" (L2-012 AC2)', async () => {
    const fixture = TestBed.createComponent(DashboardPage);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    const fab = el.querySelector('button.hq-fab') as HTMLButtonElement;
    fab.click();
    fixture.detectChanges();

    const noteItem = Array.from(el.querySelectorAll('.hq-fab-wrap [role="menuitem"]')).find((b) => b.textContent?.trim() === 'Note') as HTMLButtonElement;
    noteItem.click();
    fixture.detectChanges();

    const req = http.expectOne('/api/dashboards/dash-hq/cards');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ kind: 'note' });
    req.flush({ id: 'c-note-1', kind: 'note', title: 'Note', colSpan: 4, noteBody: '' });

    await fixture.whenStable();
    fixture.detectChanges();

    expect(fab.getAttribute('aria-expanded')).toBe('false');
    const added = el.querySelector('[data-card-id="c-note-1"]');
    expect(added).toBeTruthy();
    expect(added?.getAttribute('data-col-span')).toBe('4');
    expect(toasts.toasts().some((t) => t.title === 'Added Note')).toBe(true);
  });

  it('enters Edit mode on "..." > "Edit", rejects blank title on Enter, and exits cleanly on Escape (L2-013 AC1-AC3, L2-032 AC3)', () => {
    const fixture = TestBed.createComponent(DashboardPage);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    const trigger = el.querySelector('[data-card-id="c-meetings"] .hq-card__menu-btn') as HTMLButtonElement;
    trigger.click();
    fixture.detectChanges();

    const editAction = Array.from(el.querySelectorAll('[data-card-id="c-meetings"] [role="menuitem"]')).find((b) => b.textContent?.trim() === 'Edit') as HTMLButtonElement;
    editAction.click();
    fixture.detectChanges();

    expect(store.editMode()).toBe(true);
    const input = el.querySelector('#card-title-c-meetings') as HTMLInputElement;
    expect(input).toBeTruthy();

    // Clearing the title and pressing Enter rejects with inline error and preserves previous title.
    input.value = '   ';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    fixture.detectChanges();

    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(el.querySelector('#card-title-err-c-meetings')?.textContent).toMatch(/enter a card title/i);
    expect(store.activeDashboard()?.cards.find((c) => c.id === 'c-meetings')?.title).toBe('Meetings');

    // Pressing Escape cancels editing, clears error, and preserves the previous title.
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();

    expect(el.querySelector('#card-title-c-meetings')).toBeNull();
    expect(el.querySelector('#card-title-err-c-meetings')).toBeNull();
    expect(store.activeDashboard()?.cards.find((c) => c.id === 'c-meetings')?.title).toBe('Meetings');
  });

  it('removes a card on "..." > "Delete", calls API, and displays toast "Deleted <title>" (L2-013 AC4)', async () => {
    const fixture = TestBed.createComponent(DashboardPage);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    const trigger = el.querySelector('[data-card-id="c-meetings"] .hq-card__menu-btn') as HTMLButtonElement;
    trigger.click();
    fixture.detectChanges();

    const deleteAction = Array.from(el.querySelectorAll('[data-card-id="c-meetings"] [role="menuitem"]')).find((b) => b.textContent?.trim() === 'Delete') as HTMLButtonElement;
    deleteAction.click();
    fixture.detectChanges();

    const req = http.expectOne('/api/dashboards/dash-hq/cards/c-meetings');
    expect(req.request.method).toBe('DELETE');
    req.flush(null, { status: 204, statusText: 'No Content' });

    await new Promise((r) => setTimeout(r, 0));
    fixture.detectChanges();

    expect(el.querySelector('[data-card-id="c-meetings"]')).toBeNull();
    expect(toasts.toasts().some((t) => t.title === 'Deleted Meetings')).toBe(true);
  });
});
