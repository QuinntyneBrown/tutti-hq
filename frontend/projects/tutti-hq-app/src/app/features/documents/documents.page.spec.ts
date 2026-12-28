// Traces to: L2-007, L2-027, L2-036, L2-037, L2-049
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TuttiToastService } from '@tutti/ui';
import { routes } from '../../app.routes';
import { WorkspaceDocument } from '../../core/models';
import { WorkspaceStore } from '../../core/workspace-store';
import { DocumentsPage } from './documents.page';

const SEEDED_DOCS: WorkspaceDocument[] = [
  { id: 'doc-1', title: 'Northstar Q1 Advisory Retainer SOW', type: 'SOW', excerpt: '36 hr/wk retainer.', summary: 'Full retainer summary.', keyFacts: ['Rate: $200/hr', 'Term: Jan 1 – Mar 31'], filePath: 'C:\\consulting\\northstar-api\\docs\\SOW-2027-Q1.md', domain: 'Consulting', agent: 'Atlas', updated: '2h ago' },
  { id: 'doc-2', title: 'Dead-Letter Queue Retry Topology Recap', type: 'Recap', excerpt: 'Retry benchmarks.', summary: 'Backoff recap.', keyFacts: ['42/42 passing'], filePath: 'C:\\projects\\tutti-hq\\docs\\dlq.md', domain: 'Consulting', agent: 'Vera', updated: '45m ago' },
  { id: 'doc-3', title: 'Scarborough Bluffs Golden-Hour Shoot Map', type: 'Shoot Guide', excerpt: 'Location map.', summary: 'Bluffs summary.', keyFacts: ['Sat 15:30'], filePath: 'C:\\photos\\bluffs.md', domain: 'Photography', agent: 'Luma', updated: 'Yesterday' },
  { id: 'doc-4', title: 'Q4 Tax Reserve & Photography P&L', type: 'Report', excerpt: 'HST summary.', summary: 'Tax summary.', keyFacts: ['$4,620 due Dec 31'], filePath: 'C:\\finance\\pnl.md', domain: 'Finance', agent: 'Penn', updated: 'Dec 26' },
  { id: 'doc-5', title: 'March Break Muskoka Cabin Shortlist', type: 'Plan', excerpt: 'Three cabins.', summary: 'Cabin shortlist.', keyFacts: ['3 properties'], filePath: 'C:\\family\\cabins.md', domain: 'Family', agent: 'Clara', updated: 'Dec 25' },
  { id: 'doc-6', title: 'Event-Bus Cutover Migration Runbook', type: 'Runbook', excerpt: 'Rollback triggers.', summary: 'Runbook.', keyFacts: ['Zero downtime'], filePath: 'C:\\consulting\\runbook.md', domain: 'Consulting', agent: 'Atlas', updated: 'Dec 23' },
  { id: 'doc-7', title: 'Chen Family Gallery Delivery & Print Note', type: 'Client Note', excerpt: 'Delivery note.', summary: 'Client note.', keyFacts: ['65 selects'], filePath: 'C:\\photos\\chen.md', domain: 'Photography', agent: 'Luma', updated: 'Dec 22' },
];

describe('DocumentsPage v2 inline reader, filters & Undo delete (slice 044)', () => {
  let http: HttpTestingController;
  let store: WorkspaceStore;
  let toasts: TuttiToastService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DocumentsPage],
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    store = TestBed.inject(WorkspaceStore);
    toasts = TestBed.inject(TuttiToastService);
    store.status.set('ready');
    store.documents.set(SEEDED_DOCS);
  });

  afterEach(() => http.verify());

  it('renders 1–5 of 7 paginated rows, filters by domain and live search, and resets cleanly', () => {
    const fixture = TestBed.createComponent(DocumentsPage);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    expect(el.querySelectorAll('[data-testid="document-row"]').length).toBe(5);
    expect(el.textContent).toContain('1–5 of 7');

    const input = el.querySelector<HTMLInputElement>('#doc-search')!;
    input.value = 'cabin';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(el.querySelectorAll('[data-testid="document-row"]').length).toBe(1);
    expect(el.textContent).toContain('March Break Muskoka Cabin Shortlist');

    input.value = 'no-match-xyz';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(el.textContent).toContain('No matching documents');

    const clearBtn = Array.from(el.querySelectorAll<HTMLButtonElement>('button')).find((b) => b.textContent?.trim() === 'Clear filters')!;
    clearBtn.click();
    fixture.detectChanges();
    expect(input.value).toBe('');
    expect(el.textContent).toContain('1–5 of 7');
  });

  it('expands inline reader with keyFacts, path, Copy, Discuss, and Delete with Undo toast restore', async () => {
    const fixture = TestBed.createComponent(DocumentsPage);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    el.querySelector<HTMLButtonElement>('[data-testid="document-row"] button.hq-dueq-row')?.click();
    const openReq = http.expectOne('/api/documents/doc-1/open');
    expect(openReq.request.method).toBe('POST');
    openReq.flush(null);
    fixture.detectChanges();

    const reader = el.querySelector('[data-testid="document-reader"]')!;
    expect(reader.textContent).toContain('Full retainer summary.');
    expect(reader.textContent).toContain('Rate: $200/hr');
    expect(reader.textContent).toContain('SOW-2027-Q1.md');

    el.querySelector<HTMLButtonElement>('[data-testid="doc-copy-btn"]')?.click();
    await new Promise((r) => setTimeout(r, 0));
    expect(toasts.toasts().some((t) => t.title.includes('Copied'))).toBe(true);

    // Delete via confirm dialog -> Undo toast restores via API
    el.querySelector<HTMLButtonElement>('[data-testid="doc-delete-btn"]')?.click();
    fixture.detectChanges();
    const confirmBtn = el.querySelector<HTMLButtonElement>('tutti-confirm-dialog .btn--danger')!;
    confirmBtn.click();
    const delReq = http.expectOne('/api/documents/doc-1');
    expect(delReq.request.method).toBe('DELETE');
    delReq.flush(null, { status: 204, statusText: 'No Content' });
    await new Promise((r) => setTimeout(r, 0));
    fixture.detectChanges();

    expect(store.documents().length).toBe(6);
    const undoToast = toasts.toasts().find((t) => t.action?.label === 'Undo');
    expect(undoToast).toBeTruthy();

    const restorePromise = undoToast!.action!.handler();
    const restoreReq = http.expectOne('/api/documents/doc-1/restore');
    expect(restoreReq.request.method).toBe('POST');
    restoreReq.flush(SEEDED_DOCS[0]);
    await restorePromise;
    expect(store.documents().length).toBe(7);
  });

  it('filters 1,000 documents within <= 150ms p95 (L2-036)', () => {
    store.documents.set(
      Array.from({ length: 1000 }, (_, i) => ({
        id: `bulk-${i + 1}`,
        title: (i + 1) % 25 === 0 ? `Cabin Plan ${i + 1}` : `Workspace Note ${i + 1}`,
        type: 'Report',
        excerpt: `Excerpt ${i + 1}`,
        domain: i % 2 === 0 ? 'Consulting' : 'Family',
        agent: 'Vera',
        updated: 'Dec 20',
      })),
    );

    const fixture = TestBed.createComponent(DocumentsPage);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('1–5 of 1000');

    const input = el.querySelector<HTMLInputElement>('#doc-search')!;
    const timings: number[] = [];
    for (let i = 0; i < 10; i++) {
      const start = performance.now();
      input.value = i % 2 === 0 ? 'cabin' : '';
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      timings.push(performance.now() - start);
    }
    timings.sort((a, b) => a - b);
    const p95 = timings[Math.ceil(timings.length * 0.95) - 1];
    expect(p95).toBeLessThanOrEqual(150);
  });
});
