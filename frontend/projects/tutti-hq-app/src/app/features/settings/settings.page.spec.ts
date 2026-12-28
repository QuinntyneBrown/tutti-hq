// Traces to: L2-002, L2-029, L2-033, L2-034, L2-039
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TUTTI_THEME_STORAGE_KEY, TuttiThemeService, TuttiToastService } from '@tutti/ui';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { WorkspaceSnapshot } from '../../core/models';
import { WorkspaceStore } from '../../core/workspace-store';
import { SettingsPage } from './settings.page';

const INITIAL_FOLDERS = [
  'C:\\projects\\tutti-hq',
  'C:\\consulting\\northstar-api',
  'C:\\photos\\2026-chen-family',
];

function seedSnapshot(): WorkspaceSnapshot {
  return {
    operator: { name: 'Quinntyne Brown', initials: 'QB' },
    settings: { theme: 'light', trustedFolders: [...INITIAL_FOLDERS] },
    defaultDashboardId: 'daily-hq',
    dashboards: [],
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

describe('SettingsPage (L2-002, L2-029, L2-033, L2-034)', () => {
  let http: HttpTestingController;
  let store: WorkspaceStore;
  let theme: TuttiThemeService;
  let toast: TuttiToastService;

  beforeEach(async () => {
    localStorage.clear();
    document.documentElement.setAttribute('data-theme', 'light');

    await TestBed.configureTestingModule({
      imports: [SettingsPage],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    store = TestBed.inject(WorkspaceStore);
    theme = TestBed.inject(TuttiThemeService);
    toast = TestBed.inject(TuttiToastService);

    const loadPromise = store.load();
    http.expectOne('/api/workspace').flush(seedSnapshot());
    await loadPromise;
  });

  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  it('renders strictly the Appearance and Trusted filesystem folders sections without auth/billing tabs', () => {
    const fixture = TestBed.createComponent(SettingsPage);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    const headings = Array.from(el.querySelectorAll('h2')).map((h) => h.textContent?.trim());
    expect(headings).toEqual(['Appearance', 'Trusted filesystem folders']);
    expect(el.textContent).not.toMatch(/sign in|password|billing|account/i);

    const rows = Array.from(el.querySelectorAll('[data-testid="trusted-folder-row"]'));
    expect(rows.length).toBe(3);
    expect(rows[0].querySelector('.mono')?.textContent?.trim()).toBe('C:\\projects\\tutti-hq');
  });

  it('adds a valid trusted folder in monospace, syncs store, and shows confirmation toast', async () => {
    const fixture = TestBed.createComponent(SettingsPage);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    const input = el.querySelector('#trusted-folder-input') as HTMLInputElement;
    input.value = 'C:\\projects\\client-app';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const form = el.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));
    await Promise.resolve();

    const req = http.expectOne('/api/settings/trusted-folders');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ path: 'C:\\projects\\client-app' });
    req.flush({ trustedFolders: [...INITIAL_FOLDERS, 'C:\\projects\\client-app'] }, { status: 201, statusText: 'Created' });

    await fixture.whenStable();
    fixture.detectChanges();

    expect(store.trustedFolders()).toContain('C:\\projects\\client-app');
    const rows = Array.from(el.querySelectorAll('[data-testid="trusted-folder-row"] .mono')).map((n) => n.textContent?.trim());
    expect(rows).toContain('C:\\projects\\client-app');
    expect(toast.toasts().some((t) => t.title === 'Added trusted folder: C:\\projects\\client-app')).toBe(true);
    expect(input.value).toBe('');
  });

  it('rejects empty, relative, traversal, and duplicate paths inline without calling the API', async () => {
    const fixture = TestBed.createComponent(SettingsPage);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const input = el.querySelector('#trusted-folder-input') as HTMLInputElement;
    const form = el.querySelector('form') as HTMLFormElement;

    for (const bad of ['', 'projects\\rel', 'C:\\projects\\tutti-hq\\..\\..\\Windows', 'c:\\projects\\tutti-hq']) {
      input.value = bad;
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      form.dispatchEvent(new Event('submit'));
      await fixture.whenStable();
      fixture.detectChanges();

      const err = el.querySelector('#trusted-folder-err[role="alert"]');
      expect(err?.textContent?.trim().length).toBeGreaterThan(0);
    }

    http.expectNone('/api/settings/trusted-folders');
    expect(store.trustedFolders()).toEqual(INITIAL_FOLDERS);
  });

  it('surfaces inline HTTP 400 validation error for OS system directories and leaves list unchanged', async () => {
    const fixture = TestBed.createComponent(SettingsPage);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const input = el.querySelector('#trusted-folder-input') as HTMLInputElement;
    const form = el.querySelector('form') as HTMLFormElement;

    input.value = 'C:\\Windows';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    form.dispatchEvent(new Event('submit'));
    await Promise.resolve();

    const req = http.expectOne('/api/settings/trusted-folders');
    req.flush(
      {
        title: 'Validation failed',
        status: 400,
        errors: { path: ['System directories cannot be trusted.'] },
      },
      { status: 400, statusText: 'Bad Request' },
    );

    await fixture.whenStable();
    fixture.detectChanges();

    expect(el.querySelector('#trusted-folder-err[role="alert"]')?.textContent).toContain('System directories cannot be trusted.');
    expect(store.trustedFolders()).toEqual(INITIAL_FOLDERS);
  });

  it('removes a trusted folder, updates store, and shows Removed toast', async () => {
    const fixture = TestBed.createComponent(SettingsPage);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    const removeBtn = Array.from(el.querySelectorAll('button')).find(
      (b) => b.getAttribute('aria-label') === 'Remove C:\\consulting\\northstar-api',
    ) as HTMLButtonElement;
    removeBtn.click();
    await Promise.resolve();

    const req = http.expectOne((r) => r.url === '/api/settings/trusted-folders' && r.method === 'DELETE');
    expect(req.request.params.get('path')).toBe('C:\\consulting\\northstar-api');
    req.flush({ trustedFolders: ['C:\\projects\\tutti-hq', 'C:\\photos\\2026-chen-family'] });

    await fixture.whenStable();
    fixture.detectChanges();

    expect(store.trustedFolders()).not.toContain('C:\\consulting\\northstar-api');
    expect(toast.toasts().some((t) => t.title === 'Removed C:\\consulting\\northstar-api')).toBe(true);
  });

  it('toggles Paper Light / Night Dark via API and stores only the theme key in localStorage', async () => {
    const fixture = TestBed.createComponent(SettingsPage);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    const toggle = el.querySelector('[data-testid="appearance-toggle"]') as HTMLButtonElement;
    expect(toggle.getAttribute('aria-pressed')).toBe('false');

    toggle.click();
    await Promise.resolve();

    const req = http.expectOne('/api/settings/theme');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ theme: 'dark' });
    req.flush({ theme: 'dark' });

    await fixture.whenStable();
    fixture.detectChanges();

    expect(theme.theme()).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(toggle.getAttribute('aria-pressed')).toBe('true');

    // Only the non-sensitive theme preference key may appear in browser storage (L2-034).
    const keys = Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i));
    expect(keys).toEqual([TUTTI_THEME_STORAGE_KEY]);
    expect(localStorage.getItem(TUTTI_THEME_STORAGE_KEY)).toBe('dark');
  });
});
