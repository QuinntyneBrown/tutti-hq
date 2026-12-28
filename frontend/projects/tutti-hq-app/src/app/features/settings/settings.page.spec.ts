// Traces to: L2-002, L2-029, L2-033, L2-034, L2-039, L2-049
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
  'C:\\Users\\quinn\\Documents\\LifeStack',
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

describe('SettingsPage v2 (L2-002, L2-029, L2-033, L2-034, L2-049)', () => {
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

  it('renders Appearance radiogroup and 4 trusted folders with "4 allowed" counter', () => {
    const fixture = TestBed.createComponent(SettingsPage);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    const headings = Array.from(el.querySelectorAll('h2')).map((h) => h.textContent?.trim());
    expect(headings).toEqual(['Appearance', 'Trusted folders']);
    expect(el.querySelector('[role="radiogroup"]')).toBeTruthy();
    expect(el.querySelector('[data-testid="trusted-folders-count"]')?.textContent?.trim()).toBe('4 allowed');

    const rows = Array.from(el.querySelectorAll('[data-testid="trusted-folder-row"]'));
    expect(rows.length).toBe(4);
    expect(rows[3].querySelector('.mono')?.textContent?.trim()).toBe('C:\\Users\\quinn\\Documents\\LifeStack');
  });

  it('adds a valid trusted folder through Allow folder modal, updates counter, and shows toast', async () => {
    const fixture = TestBed.createComponent(SettingsPage);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    el.querySelector<HTMLButtonElement>('[data-testid="allow-folder-btn"]')?.click();
    fixture.detectChanges();

    const input = el.querySelector('#trusted-folder-input') as HTMLInputElement;
    input.value = 'C:\\projects\\client-app';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    el.querySelector<HTMLFormElement>('[data-testid="allow-folder-form"]')!.dispatchEvent(new Event('submit'));
    await Promise.resolve();

    const req = http.expectOne('/api/settings/trusted-folders');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ path: 'C:\\projects\\client-app' });
    req.flush({ trustedFolders: [...INITIAL_FOLDERS, 'C:\\projects\\client-app'] }, { status: 201, statusText: 'Created' });

    await fixture.whenStable();
    fixture.detectChanges();

    expect(store.trustedFolders()).toContain('C:\\projects\\client-app');
    expect(el.querySelector('[data-testid="trusted-folders-count"]')?.textContent?.trim()).toBe('5 allowed');
    expect(el.querySelector('[data-testid="allow-folder-form"]')).toBeNull();
    expect(toast.toasts().some((t) => t.title === 'Added trusted folder: C:\\projects\\client-app')).toBe(true);
  });

  it('rejects empty, relative, drive root, traversal, and duplicate paths inline inside modal', async () => {
    const fixture = TestBed.createComponent(SettingsPage);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    el.querySelector<HTMLButtonElement>('[data-testid="allow-folder-btn"]')?.click();
    fixture.detectChanges();

    const input = el.querySelector('#trusted-folder-input') as HTMLInputElement;
    const form = el.querySelector('[data-testid="allow-folder-form"]') as HTMLFormElement;

    for (const bad of ['', 'projects\\rel', 'C:\\', '/', 'C:\\projects\\tutti-hq\\..\\..\\Windows', 'c:\\projects\\tutti-hq']) {
      input.value = bad;
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      form.dispatchEvent(new Event('submit'));
      await fixture.whenStable();
      fixture.detectChanges();
      expect(el.querySelector('#trusted-folder-err[role="alert"]')?.textContent?.trim().length).toBeGreaterThan(0);
    }

    http.expectNone('/api/settings/trusted-folders');
    expect(store.trustedFolders()).toEqual(INITIAL_FOLDERS);
  });

  it('surfaces inline HTTP 400 validation error for OS system directories', async () => {
    const fixture = TestBed.createComponent(SettingsPage);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    el.querySelector<HTMLButtonElement>('[data-testid="allow-folder-btn"]')?.click();
    fixture.detectChanges();

    const input = el.querySelector('#trusted-folder-input') as HTMLInputElement;
    input.value = 'C:\\Windows';
    input.dispatchEvent(new Event('input'));
    el.querySelector<HTMLFormElement>('[data-testid="allow-folder-form"]')!.dispatchEvent(new Event('submit'));
    await Promise.resolve();

    const req = http.expectOne('/api/settings/trusted-folders');
    req.flush(
      { title: 'Validation failed', status: 400, errors: { path: ['System directories cannot be trusted.'] } },
      { status: 400, statusText: 'Bad Request' },
    );

    await fixture.whenStable();
    fixture.detectChanges();
    expect(el.querySelector('#trusted-folder-err[role="alert"]')?.textContent).toContain('System directories cannot be trusted.');
  });

  it('revokes a trusted folder and updates counter', async () => {
    const fixture = TestBed.createComponent(SettingsPage);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    const revokeBtn = Array.from(el.querySelectorAll<HTMLButtonElement>('button')).find(
      (b) => b.getAttribute('aria-label') === 'Revoke C:\\consulting\\northstar-api',
    )!;
    revokeBtn.click();
    await Promise.resolve();

    const req = http.expectOne((r) => r.url === '/api/settings/trusted-folders' && r.method === 'DELETE');
    expect(req.request.params.get('path')).toBe('C:\\consulting\\northstar-api');
    req.flush({ trustedFolders: INITIAL_FOLDERS.filter((f) => f !== 'C:\\consulting\\northstar-api') });

    await fixture.whenStable();
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="trusted-folders-count"]')?.textContent?.trim()).toBe('3 allowed');
    expect(toast.toasts().some((t) => t.title === 'Removed C:\\consulting\\northstar-api')).toBe(true);
  });

  it('switches Paper Light / Night Dark via radiogroup and stores only theme key in localStorage', async () => {
    const fixture = TestBed.createComponent(SettingsPage);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    const lightBtn = el.querySelector<HTMLButtonElement>('[data-testid="theme-light-btn"]')!;
    const darkBtn = el.querySelector<HTMLButtonElement>('[data-testid="theme-dark-btn"]')!;
    expect(lightBtn.getAttribute('aria-checked')).toBe('true');
    expect(darkBtn.getAttribute('aria-checked')).toBe('false');

    darkBtn.click();
    await Promise.resolve();

    const req = http.expectOne('/api/settings/theme');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ theme: 'dark' });
    req.flush({ theme: 'dark' });

    await fixture.whenStable();
    fixture.detectChanges();

    expect(theme.theme()).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(darkBtn.getAttribute('aria-checked')).toBe('true');
    expect(lightBtn.getAttribute('aria-checked')).toBe('false');

    const keys = Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i));
    expect(keys).toEqual([TUTTI_THEME_STORAGE_KEY]);
    expect(localStorage.getItem(TUTTI_THEME_STORAGE_KEY)).toBe('dark');
  });
});
