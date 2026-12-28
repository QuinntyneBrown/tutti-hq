// Traces to: L2-003, L2-014, L2-035, L2-038
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TuttiToastHostComponent, TuttiToastService } from '@tutti/ui';
import { vi } from 'vitest';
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
      ],
    },
  ],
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

describe('DashboardPage — direct drag-to-reorder and drag-to-resize (slice 011)', () => {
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

    const loadPromise = store.load();
    http.expectOne('/api/workspace').flush(DAILY_HQ_SNAPSHOT);
    await loadPromise;
  });

  afterEach(() => {
    http.verify();
    toasts.toasts().forEach((t) => toasts.dismiss(t.id));
    vi.restoreAllMocks();
  });

  function enterEditMode(fixture: { nativeElement: HTMLElement; detectChanges: () => void }): HTMLElement {
    fixture.detectChanges();
    const el = fixture.nativeElement;
    const editBtn = Array.from(el.querySelectorAll<HTMLButtonElement>('tutti-mode-toggle button')).find(
      (b) => b.textContent?.trim() === 'Edit',
    )!;
    editBtn.click();
    fixture.detectChanges();
    return el;
  }

  it('reorders cards via drag-and-drop with Signal ring feedback and persists layout (L2-014 AC1)', async () => {
    const fixture = TestBed.createComponent(DashboardPage);
    const el = enterEditMode(fixture);

    const cardA = el.querySelector<HTMLElement>('[data-card-id="c-meetings"]')!;
    const cardB = el.querySelector<HTMLElement>('[data-card-id="c-approvals"]')!;

    const dragStartEvent = new Event('dragstart', { bubbles: true, cancelable: true });
    cardA.dispatchEvent(dragStartEvent);
    fixture.detectChanges();

    const dragOverEvent = new Event('dragover', { bubbles: true, cancelable: true });
    cardB.dispatchEvent(dragOverEvent);
    fixture.detectChanges();

    expect(dragOverEvent.defaultPrevented).toBe(true);
    expect(cardB.classList.contains('hq-card--active-drag')).toBe(true);

    const dropEvent = new Event('drop', { bubbles: true, cancelable: true });
    cardB.dispatchEvent(dropEvent);
    fixture.detectChanges();

    expect(cardB.classList.contains('hq-card--active-drag')).toBe(false);
    expect(store.activeDashboard()?.cards.map((c) => c.id)).toEqual(['c-quick', 'c-approvals', 'c-meetings']);

    const req = http.expectOne('/api/dashboards/dash-hq/layout');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({
      cards: [
        { id: 'c-quick', colSpan: 12 },
        { id: 'c-approvals', colSpan: 5 },
        { id: 'c-meetings', colSpan: 7 },
      ],
    });
    req.flush({
      id: 'dash-hq',
      name: 'Daily HQ',
      cards: [
        { id: 'c-quick', kind: 'quick-chat', title: 'Ask Tutti Bot', colSpan: 12 },
        { id: 'c-approvals', kind: 'approvals', title: 'Needs your sign-off', colSpan: 5 },
        { id: 'c-meetings', kind: 'meetings', title: 'Meetings', colSpan: 7 },
      ],
    });
    await fixture.whenStable();
  });

  it('disables card dragging during inline title-edit mode so text selection works (L2-014 AC3)', () => {
    const fixture = TestBed.createComponent(DashboardPage);
    const el = enterEditMode(fixture);

    const card = el.querySelector<HTMLElement>('[data-card-id="c-meetings"]')!;
    expect(card.getAttribute('draggable')).toBe('true');

    const trigger = card.querySelector<HTMLButtonElement>('.hq-card__menu-btn')!;
    trigger.click();
    fixture.detectChanges();

    const editAction = Array.from(card.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')).find(
      (b) => b.textContent?.trim() === 'Edit',
    )!;
    editAction.click();
    fixture.detectChanges();

    expect(card.getAttribute('draggable')).toBeNull();
    const dragStartEvent = new Event('dragstart', { bubbles: true, cancelable: true });
    card.dispatchEvent(dragStartEvent);
    expect(dragStartEvent.defaultPrevented).toBe(true);
  });

  it('exposes accessible resize separator, clamps pointer resize to [3, 12], and persists on release (L2-014 AC2, L2-035 AC3, L2-038 AC2)', async () => {
    const fixture = TestBed.createComponent(DashboardPage);
    const el = enterEditMode(fixture);

    const grid = el.querySelector<HTMLElement>('.hq-grid-12')!;
    const rectSpy = vi.spyOn(grid, 'getBoundingClientRect').mockReturnValue({
      width: 1200,
      height: 600,
      top: 0,
      left: 0,
      right: 1200,
      bottom: 600,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    // Run requestAnimationFrame synchronously to verify coalescing & frame work.
    const rafCallbacks: FrameRequestCallback[] = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      rafCallbacks.push(cb);
      return rafCallbacks.length;
    });
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});

    const handle = el.querySelector<HTMLElement>('[data-card-id="c-meetings"] .hq-resize-handle')!;
    expect(handle.getAttribute('role')).toBe('separator');
    expect(handle.getAttribute('aria-orientation')).toBe('vertical');
    expect(handle.getAttribute('aria-label')).toBe('Resize Meetings');
    expect(handle.getAttribute('aria-valuemin')).toBe('3');
    expect(handle.getAttribute('aria-valuemax')).toBe('12');
    expect(handle.getAttribute('aria-valuenow')).toBe('7');

    // UI restraint: no stepper buttons or column-number badges in Edit mode.
    expect(el.textContent).not.toMatch(/\b12\s*col/i);
    expect(el.querySelectorAll('.hq-resize-handle').length).toBe(3);

    handle.dispatchEvent(new MouseEvent('pointerdown', { clientX: 700, bubbles: true, cancelable: true }));
    fixture.detectChanges();
    expect(el.querySelector('[data-card-id="c-meetings"]')?.classList.contains('hq-card--active-drag')).toBe(true);

    // Drag far left -> should clamp to 3. Multiple moves before rAF fires coalesce into 1 frame.
    rafCallbacks.length = 0;
    const start = performance.now();
    window.dispatchEvent(new MouseEvent('pointermove', { clientX: 100 }));
    window.dispatchEvent(new MouseEvent('pointermove', { clientX: -500 }));
    expect(rafCallbacks.length).toBe(1);
    rafCallbacks.shift()!(performance.now());
    const elapsed = performance.now() - start;
    expect(elapsed).toBeLessThanOrEqual(16.7);
    fixture.detectChanges();

    expect(store.activeDashboard()?.cards.find((c) => c.id === 'c-meetings')?.colSpan).toBe(3);
    expect(rectSpy).toHaveBeenCalledTimes(1);

    // Drag far right on release -> should clamp to 12 and persist.
    window.dispatchEvent(new MouseEvent('pointerup', { clientX: 2000 }));
    fixture.detectChanges();

    expect(el.querySelector('[data-card-id="c-meetings"]')?.classList.contains('hq-card--active-drag')).toBe(false);
    expect(store.activeDashboard()?.cards.find((c) => c.id === 'c-meetings')?.colSpan).toBe(12);

    const req = http.expectOne('/api/dashboards/dash-hq/cards/c-meetings');
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ colSpan: 12 });
    req.flush({ id: 'c-meetings', kind: 'meetings', title: 'Meetings', colSpan: 12 });
    await fixture.whenStable();
  });

  it('restores original colSpan and clears highlight on pointercancel without persisting (L2-014 AC2)', () => {
    const fixture = TestBed.createComponent(DashboardPage);
    const el = enterEditMode(fixture);

    const grid = el.querySelector<HTMLElement>('.hq-grid-12')!;
    vi.spyOn(grid, 'getBoundingClientRect').mockReturnValue({
      width: 1200,
      height: 600,
      top: 0,
      left: 0,
      right: 1200,
      bottom: 600,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    const handle = el.querySelector<HTMLElement>('[data-card-id="c-meetings"] .hq-resize-handle')!;
    handle.dispatchEvent(new MouseEvent('pointerdown', { clientX: 700, bubbles: true, cancelable: true }));
    fixture.detectChanges();
    expect(el.querySelector('[data-card-id="c-meetings"]')?.classList.contains('hq-card--active-drag')).toBe(true);

    store.resizeCardLocal('c-meetings', 4);
    fixture.detectChanges();

    window.dispatchEvent(new Event('pointercancel'));
    fixture.detectChanges();

    expect(el.querySelector('[data-card-id="c-meetings"]')?.classList.contains('hq-card--active-drag')).toBe(false);
    expect(store.activeDashboard()?.cards.find((c) => c.id === 'c-meetings')?.colSpan).toBe(7);
  });

  it('adjusts colSpan via Left/Right Arrow keys on resize separator, clamped to [3, 12], and persists (L2-038 AC2)', async () => {
    const fixture = TestBed.createComponent(DashboardPage);
    const el = enterEditMode(fixture);

    const handle = el.querySelector<HTMLElement>('[data-card-id="c-meetings"] .hq-resize-handle')!;
    handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    fixture.detectChanges();

    const incReq = http.expectOne('/api/dashboards/dash-hq/cards/c-meetings');
    expect(incReq.request.method).toBe('PATCH');
    expect(incReq.request.body).toEqual({ colSpan: 8 });
    incReq.flush({ id: 'c-meetings', kind: 'meetings', title: 'Meetings', colSpan: 8 });
    await fixture.whenStable();
    fixture.detectChanges();
    expect(handle.getAttribute('aria-valuenow')).toBe('8');

    // Already at max (12): ArrowRight does not emit a network request.
    const maxHandle = el.querySelector<HTMLElement>('[data-card-id="c-quick"] .hq-resize-handle')!;
    maxHandle.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    fixture.detectChanges();
    http.expectNone('/api/dashboards/dash-hq/cards/c-quick');

    // Decrement from 8 -> 7 with ArrowLeft.
    handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }));
    fixture.detectChanges();
    const decReq = http.expectOne('/api/dashboards/dash-hq/cards/c-meetings');
    expect(decReq.request.method).toBe('PATCH');
    expect(decReq.request.body).toEqual({ colSpan: 7 });
    decReq.flush({ id: 'c-meetings', kind: 'meetings', title: 'Meetings', colSpan: 7 });
    await fixture.whenStable();
  });

  it('ignores pointer resize when grid width is zero (defensive guard)', () => {
    const fixture = TestBed.createComponent(DashboardPage);
    const el = enterEditMode(fixture);

    const grid = el.querySelector<HTMLElement>('.hq-grid-12')!;
    vi.spyOn(grid, 'getBoundingClientRect').mockReturnValue({
      width: 0,
      height: 0,
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    const handle = el.querySelector<HTMLElement>('[data-card-id="c-meetings"] .hq-resize-handle')!;
    handle.dispatchEvent(new MouseEvent('pointerdown', { clientX: 0, bubbles: true, cancelable: true }));
    fixture.detectChanges();

    expect(el.querySelector('[data-card-id="c-meetings"]')?.classList.contains('hq-card--active-drag')).toBe(false);
    expect(store.activeDashboard()?.cards.find((c) => c.id === 'c-meetings')?.colSpan).toBe(7);
  });
});
