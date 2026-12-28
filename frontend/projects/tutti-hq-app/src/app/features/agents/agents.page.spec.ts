// Traces to: L2-025, L2-026, L2-032, L2-036, L2-040, L2-049
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { routes } from '../../app.routes';
import { Agent } from '../../core/models';
import { WorkspaceStore } from '../../core/workspace-store';
import { AgentsPage } from './agents.page';

const SEEDED_AGENTS: Agent[] = [
  { id: 'tutti-bot', name: 'Tutti Bot', specialty: 'Chief Coordinator', domain: 'All of HQ', status: 'active', bio: 'Primary orchestrator.', activity: 'Routing morning updates.', capabilities: ['Multi-agent handoff', 'Meetings', 'Schedules', 'Workspace memory'], initials: 'TB', tint: '#E8432A', custom: false },
  { id: 'atlas', name: 'Atlas', specialty: 'Principal Software Architect', domain: 'Software Consulting', status: 'in-meeting', bio: 'Handles architecture reviews.', activity: 'Verifying PR #418.', capabilities: ['Filesystem folders', 'Code review', 'PR & CI checks', 'Tech specs'], initials: 'AT', tint: '#24344D', custom: false },
  { id: 'luma', name: 'Luma', specialty: 'Photography Producer', domain: 'Photography', status: 'active', bio: 'Manages client shoot schedules.', activity: 'Preparing gallery notes.', capabilities: ['Shoot maps', 'Client comms', 'Gallery checklists', 'Pricing quotes'], initials: 'LM', tint: '#7A3E2D', custom: false },
  { id: 'clara', name: 'Clara', specialty: 'Family & Household Coordinator', domain: 'Wife and Kids · Shopping', status: 'ready', bio: 'Keeps family calendars tidy.', activity: 'Ready for weekend itinerary.', capabilities: ['Family planning', 'Shopping lists', 'Reminders', 'Travel briefs'], initials: 'CL', tint: '#3D5A6C', custom: false },
  { id: 'nora', name: 'Nora', specialty: 'Health & Nutrition Coach', domain: 'Health · Nutrition', status: 'ready', bio: 'Plans cycling and meals.', activity: 'Synced Sunday menu.', capabilities: ['Training plans', 'Meal prep', 'Macro checks', 'Grocery handoff'], initials: 'NR', tint: '#1E7A56', custom: false },
  { id: 'penn', name: 'Penn', specialty: 'Finance & Tax Analyst', domain: 'Finance and Saving', status: 'active', bio: 'Tracks consulting invoices.', activity: 'Drafting Q4 reconciliation.', capabilities: ['Cashflow', 'Expense tagging', 'Tax reserves', 'Subscription audit'], initials: 'PN', tint: '#4B3E66', custom: false },
  { id: 'vera', name: 'Vera', specialty: 'Research & Strategy Lead', domain: 'Software Consulting', status: 'in-meeting', bio: 'Synthesizes benchmarks.', activity: 'In Morning architecture triage.', capabilities: ['Deep research', 'Benchmarks', 'Document drafting', 'Competitive analysis'], initials: 'VR', tint: '#5A4336', custom: false },
  { id: 'milo', name: 'Milo', specialty: 'Ops & Automation Engineer', domain: 'Scheduled Work', status: 'ready', bio: 'Runs recurring jobs.', activity: 'Standing by for hygiene run.', capabilities: ['Cron schedules', 'Backups', 'Release gates', 'Audit logs'], initials: 'ML', tint: '#255243', custom: false },
];

describe('AgentsPage v2 paginated hairline roster, modal & delete (slice 042)', () => {
  let http: HttpTestingController;
  let store: WorkspaceStore;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AgentsPage],
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    store = TestBed.inject(WorkspaceStore);
    router = TestBed.inject(Router);
    store.agents.set(SEEDED_AGENTS);
    store.status.set('ready');
    store.loadError.set('');
  });

  afterEach(() => http.verify());

  it('renders paginated 1–5 of 8 hairline roster with status dots, zero nested buttons, and expandable capabilities', () => {
    const fixture = TestBed.createComponent(AgentsPage);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    const rows = Array.from(el.querySelectorAll('[data-testid="agent-row"]'));
    expect(rows.length).toBe(5);
    expect(el.textContent).toContain('1–5 of 8');
    expect(el.querySelectorAll('button button').length).toBe(0);
    expect(rows[0].querySelector('.hq-status-dot')).toBeTruthy();

    rows[0].querySelector<HTMLButtonElement>('.hq-agent-row-v2__main')?.click();
    fixture.detectChanges();
    const detail = el.querySelector('[data-testid="agent-detail"]');
    expect(detail?.querySelectorAll('.hq-cap-pill').length).toBe(4);
    expect(detail?.querySelector('[data-testid="delete-agent-btn"]')).toBeNull();
  });

  it('filters to Photography and shows no-results reset when empty', () => {
    const fixture = TestBed.createComponent(AgentsPage);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    const photoPill = Array.from(el.querySelectorAll<HTMLButtonElement>('.hq-dueq-filter')).find(
      (b) => b.textContent?.trim() === 'Photography',
    )!;
    photoPill.click();
    fixture.detectChanges();
    expect(el.querySelectorAll('[data-testid="agent-row"]').length).toBe(1);
    expect(el.querySelector('[data-testid="agent-row"]')?.getAttribute('data-agent')).toBe('luma');

    store.agents.set(SEEDED_AGENTS.filter((a) => a.domain !== 'Photography'));
    fixture.detectChanges();
    expect(el.textContent).toContain('No matching agents');
    const resetBtn = Array.from(el.querySelectorAll<HTMLButtonElement>('tutti-state-frame button')).find(
      (b) => b.textContent?.trim() === 'Show all agents',
    )!;
    resetBtn.click();
    fixture.detectChanges();
    expect(el.querySelectorAll('[data-testid="agent-row"]').length).toBe(5);
  });

  it('launches Chat for Clara when Chat button is clicked', async () => {
    const navSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const fixture = TestBed.createComponent(AgentsPage);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    el.querySelector<HTMLButtonElement>('button[aria-label="Chat with Clara"]')?.click();
    await fixture.whenStable();
    expect(store.selectedAgentId()).toBe('clara');
    expect(navSpy).toHaveBeenCalledWith(['/chat']);
  });

  it('creates custom agent via focus-trapped dialog and deletes via confirm dialog', async () => {
    const fixture = TestBed.createComponent(AgentsPage);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    el.querySelector<HTMLButtonElement>('[data-testid="new-agent-btn"]')?.click();
    fixture.detectChanges();

    const form = el.querySelector<HTMLFormElement>('[data-testid="new-agent-form"]')!;
    // Blank validation first
    form.dispatchEvent(new Event('submit', { cancelable: true }));
    fixture.detectChanges();
    expect(el.querySelector('#agent-name-err')?.textContent).toContain('Enter an agent name.');
    http.expectNone('/api/agents');

    const nameIn = el.querySelector<HTMLInputElement>('#agent-name')!;
    const specIn = el.querySelector<HTMLInputElement>('#agent-specialty')!;
    nameIn.value = 'Theo';
    nameIn.dispatchEvent(new Event('input'));
    specIn.value = 'Client Proposals';
    specIn.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    form.dispatchEvent(new Event('submit', { cancelable: true }));
    const postReq = http.expectOne('/api/agents');
    postReq.flush({
      id: 'theo', name: 'Theo', specialty: 'Client Proposals', domain: 'Software Consulting',
      status: 'ready', bio: 'Custom bio.', activity: 'Ready.', capabilities: ['Client Proposals'],
      initials: 'TH', tint: '#24344D', custom: true,
    } satisfies Agent);
    await new Promise((r) => setTimeout(r, 0));
    fixture.detectChanges();
    expect(store.agents().length).toBe(9);
    expect(el.querySelector('[data-testid="new-agent-form"]')).toBeNull();

    // Switch to page 2, expand Theo, request delete, confirm
    const page2Btn = Array.from(el.querySelectorAll<HTMLButtonElement>('.pagination__item')).find(
      (b) => b.textContent?.trim() === '2',
    )!;
    page2Btn.click();
    fixture.detectChanges();
    const theoRow = el.querySelector('[data-agent="theo"]')!;
    theoRow.querySelector<HTMLButtonElement>('.hq-agent-row-v2__main')?.click();
    fixture.detectChanges();
    theoRow.querySelector<HTMLButtonElement>('[data-testid="delete-agent-btn"]')?.click();
    fixture.detectChanges();

    const confirmBtn = Array.from(el.querySelectorAll<HTMLButtonElement>('tutti-confirm-dialog .btn--danger'))[0];
    confirmBtn.click();
    const delReq = http.expectOne('/api/agents/theo');
    expect(delReq.request.method).toBe('DELETE');
    delReq.flush(null, { status: 204, statusText: 'No Content' });
    await new Promise((r) => setTimeout(r, 0));
    fixture.detectChanges();
    expect(store.agents().some((a) => a.id === 'theo')).toBe(false);
  });

  it('filters 100 agents by domain within <= 150ms (p95) (L2-036)', () => {
    const domains = ['Software Consulting', 'Photography', 'Wife and Kids · Shopping', 'Health · Nutrition', 'Finance and Saving'];
    store.agents.set(
      Array.from({ length: 100 }, (_, i) => ({
        id: `agent-${i}`, name: `Agent ${i}`, specialty: `Specialty ${i}`, domain: domains[i % domains.length],
        status: 'ready' as const, bio: `Bio ${i}`, activity: 'Ready.', capabilities: ['Cap 1', 'Cap 2'],
        initials: 'AG', tint: '#24344D', custom: true,
      })),
    );

    const fixture = TestBed.createComponent(AgentsPage);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const photoPill = Array.from(el.querySelectorAll<HTMLButtonElement>('.hq-dueq-filter')).find((b) => b.textContent?.trim() === 'Photography')!;
    const softwarePill = Array.from(el.querySelectorAll<HTMLButtonElement>('.hq-dueq-filter')).find((b) => b.textContent?.trim() === 'Software Consulting')!;

    photoPill.click();
    fixture.detectChanges();
    expect(el.textContent).toContain('1–5 of 20');

    const samples: number[] = [];
    for (let i = 0; i < 10; i++) {
      const start = performance.now();
      (i % 2 === 0 ? softwarePill : photoPill).click();
      fixture.detectChanges();
      samples.push(performance.now() - start);
    }
    samples.sort((a, b) => a - b);
    const p95 = samples[Math.floor(samples.length * 0.95) - 1] ?? samples[samples.length - 1];
    expect(p95).toBeLessThanOrEqual(150);
  });
});
