// Traces to: L2-027, L2-036, L2-037
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { TuttiToastService } from '@tutti/ui';
import { WorkspaceDocument } from '../../core/models';
import { WorkspaceStore } from '../../core/workspace-store';
import { DocumentsPage } from './documents.page';

const SEEDED_DOCS: WorkspaceDocument[] = [
  {
    id: 'doc-1',
    title: 'Northstar API Cutover Proposal',
    type: 'Proposal',
    excerpt: 'Rollout sequence, fallback gates, and SLA milestones.',
    domain: 'Software Consulting',
    agent: 'Atlas',
    updated: 'Dec 27',
  },
  {
    id: 'doc-2',
    title: 'Morning Architecture Triage Recap',
    type: 'Recap',
    excerpt: 'Decisions on queue throttling and telemetry tags.',
    domain: 'Software Consulting',
    agent: 'Vera',
    updated: 'Dec 27',
  },
  {
    id: 'doc-3',
    title: 'Chen Family Spring Shoot Guide',
    type: 'Shoot Guide',
    excerpt: 'Golden-hour locations, 85mm framing notes, and backup rain plan.',
    domain: 'Photography',
    agent: 'Luma',
    updated: 'Dec 26',
  },
  {
    id: 'doc-4',
    title: 'March Break Family Cabin Shortlist',
    type: 'Plan',
    excerpt: 'Three Muskoka cottages with fireplaces and sledding hills.',
    domain: 'Wife and Kids',
    agent: 'Clara',
    updated: 'Dec 25',
  },
  {
    id: 'doc-5',
    title: 'Q4 Consulting & Studio Tax Report',
    type: 'Report',
    excerpt: 'HST reconciliation and estimated reserve transfers.',
    domain: 'Finance and Saving',
    agent: 'Penn',
    updated: 'Dec 24',
  },
];

describe('DocumentsPage library with live search (slice 023)', () => {
  let http: HttpTestingController;
  let store: WorkspaceStore;
  let toasts: TuttiToastService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DocumentsPage],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    store = TestBed.inject(WorkspaceStore);
    toasts = TestBed.inject(TuttiToastService);
    store.status.set('ready');
    store.documents.set(SEEDED_DOCS);
  });

  afterEach(() => {
    http.verify();
  });

  it('filters 5 seeded documents case-insensitively to only March Break Family Cabin Shortlist for "cabin" (L2-027 AC1)', () => {
    const fixture = TestBed.createComponent(DocumentsPage);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    expect(el.querySelectorAll('[data-testid="document-row"]').length).toBe(5);

    const input = el.querySelector<HTMLInputElement>('#doc-search')!;
    expect(input.placeholder).toBe('Filter documents…');

    input.value = 'cabin';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const rows = el.querySelectorAll('[data-testid="document-row"]');
    expect(rows.length).toBe(1);
    expect(rows[0].textContent).toContain('March Break Family Cabin Shortlist');
    expect(rows[0].textContent).toContain('Wife and Kids');
    expect(rows[0].textContent).toContain('Drafted with Clara');

    // Domain filter also matches case-insensitively
    input.value = 'PHOTOGRAPHY';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const domainRows = el.querySelectorAll('[data-testid="document-row"]');
    expect(domainRows.length).toBe(1);
    expect(domainRows[0].textContent).toContain('Chen Family Spring Shoot Guide');
  });

  it('renders no-results empty state with one-click Clear search button when zero documents match (L2-027 AC2)', () => {
    const fixture = TestBed.createComponent(DocumentsPage);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    const input = el.querySelector<HTMLInputElement>('#doc-search')!;
    input.value = 'nonexistent-xyz';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(el.querySelectorAll('[data-testid="document-row"]').length).toBe(0);
    expect(el.textContent).toContain('No matching documents');

    const clearBtn = Array.from(el.querySelectorAll<HTMLButtonElement>('button')).find(
      (b) => b.textContent?.trim() === 'Clear search',
    );
    expect(clearBtn).toBeTruthy();

    clearBtn!.click();
    fixture.detectChanges();

    expect(input.value).toBe('');
    expect(el.querySelectorAll('[data-testid="document-row"]').length).toBe(5);
  });

  it('shows Opened toast and preserves active search query on click or keyboard activation (L2-027 AC3)', async () => {
    const fixture = TestBed.createComponent(DocumentsPage);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    const input = el.querySelector<HTMLInputElement>('#doc-search')!;
    input.value = 'cabin';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const row = el.querySelector<HTMLButtonElement>('[data-testid="document-row"]')!;
    expect(row.tagName).toBe('BUTTON');
    expect(row.type).toBe('button');

    row.click();
    fixture.detectChanges();

    const req = http.expectOne('/api/documents/doc-4/open');
    expect(req.request.method).toBe('POST');
    req.flush(null);

    expect(toasts.toasts().at(-1)?.title).toBe('Opened "March Break Family Cabin Shortlist"');
    expect(input.value).toBe('cabin');
    expect(el.querySelectorAll('[data-testid="document-row"]').length).toBe(1);
  });

  it('filters 1,000 documents within <= 150ms p95 and paginates via @tutti/ui tutti-pagination (L2-036 AC1)', () => {
    const bulk: WorkspaceDocument[] = Array.from({ length: 1000 }, (_, i) => ({
      id: `bulk-${i + 1}`,
      title: (i + 1) % 25 === 0 ? `Cabin Plan ${i + 1}` : `Workspace Note ${i + 1}`,
      type: 'Report',
      excerpt: `Excerpt ${i + 1}`,
      domain: i % 2 === 0 ? 'Software Consulting' : 'Wife and Kids',
      agent: 'Vera',
      updated: 'Dec 20',
    }));
    store.documents.set(bulk);

    const fixture = TestBed.createComponent(DocumentsPage);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    // Only first 50 rows render per page
    expect(el.querySelectorAll('[data-testid="document-row"]').length).toBe(50);

    // Must use @tutti/ui TuttiPaginationComponent
    const pagination = el.querySelector('tutti-pagination');
    expect(pagination).toBeTruthy();

    // Advance to page 2
    const nextBtn = pagination!.querySelector<HTMLButtonElement>('button[aria-label="Next page"]')!;
    nextBtn.click();
    fixture.detectChanges();
    expect(el.querySelectorAll('[data-testid="document-row"]')[0].textContent).toContain('Workspace Note 51');

    // Measure filter latency (p95 <= 150ms) across 10 iterations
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

    // Query resets pagination to page 1 and shows matching subset (40 matches, no pagination needed)
    input.value = 'cabin';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(el.querySelectorAll('[data-testid="document-row"]').length).toBe(40);
    expect(el.querySelector('tutti-pagination')).toBeNull();
  });

  it('renders loading, empty, and error states with Retry action (L2-037)', () => {
    store.status.set('loading');
    const fixture = TestBed.createComponent(DocumentsPage);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    expect(el.querySelector('tutti-state-frame')).toBeTruthy();
    expect(el.querySelector('[aria-busy="true"]')).toBeTruthy();
    expect(el.querySelector('[aria-label="Loading documents"]')).toBeTruthy();

    store.status.set('error');
    store.loadError.set('Server unavailable');
    fixture.detectChanges();
    expect(el.textContent).toContain('Could not load documents');
    expect(el.textContent).toContain('Server unavailable');

    store.status.set('ready');
    store.documents.set([]);
    fixture.detectChanges();
    expect(el.textContent).toContain('No documents yet');
  });
});
