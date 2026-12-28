// Traces to: L2-025, L2-026, L2-032, L2-036, L2-040
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { routes } from '../../app.routes';
import { Agent } from '../../core/models';
import { WorkspaceStore } from '../../core/workspace-store';
import { AgentsPage } from './agents.page';

const SEEDED_AGENTS: Agent[] = [
  {
    id: 'tutti-bot', name: 'Tutti Bot', specialty: 'Chief Coordinator', domain: 'All of HQ', status: 'active',
    bio: 'Primary orchestrator across meetings, chats, scheduled work, and your entire Life Stack.',
    activity: 'Routing morning updates.',
    capabilities: ['Multi-agent handoff', 'Meetings', 'Schedules', 'Workspace memory'],
    initials: 'TB', tint: '#E8432A', custom: false,
  },
  {
    id: 'atlas', name: 'Atlas', specialty: 'Principal Software Architect', domain: 'Software Consulting', status: 'in-meeting',
    bio: 'Handles architecture reviews, codebases, PR checks, test suites, and technical SOWs.',
    activity: 'Verifying PR #418.',
    capabilities: ['Filesystem folders', 'Code review', 'PR & CI checks', 'Tech specs'],
    initials: 'AT', tint: '#24344D', custom: false,
  },
  {
    id: 'luma', name: 'Luma', specialty: 'Photography Producer', domain: 'Photography', status: 'active',
    bio: 'Manages client shoot schedules, lighting maps, gallery delivery copy, and gear checklists.',
    activity: 'Preparing gallery notes.',
    capabilities: ['Shoot maps', 'Client comms', 'Gallery checklists', 'Pricing quotes'],
    initials: 'LM', tint: '#7A3E2D', custom: false,
  },
  {
    id: 'clara', name: 'Clara', specialty: 'Family & Household Coordinator', domain: 'Wife and Kids · Shopping', status: 'ready',
    bio: 'Keeps family calendars for Vanessa, Olivia, and Makayla tidy.',
    activity: 'Ready for weekend itinerary.',
    capabilities: ['Family planning', 'Shopping lists', 'Reminders', 'Travel briefs'],
    initials: 'CL', tint: '#3D5A6C', custom: false,
  },
  {
    id: 'nora', name: 'Nora', specialty: 'Health & Nutrition Coach', domain: 'Health · Nutrition', status: 'ready',
    bio: 'Plans cycling/strength blocks, high-protein family meals, and recovery tracking.',
    activity: 'Synced Sunday menu.',
    capabilities: ['Training plans', 'Meal prep', 'Macro checks', 'Grocery handoff'],
    initials: 'NR', tint: '#1E7A56', custom: false,
  },
  {
    id: 'penn', name: 'Penn', specialty: 'Finance & Tax Analyst', domain: 'Finance and Saving', status: 'active',
    bio: 'Tracks consulting invoices, photography P&L, tax set-asides, and savings milestones.',
    activity: 'Drafting Q4 reconciliation.',
    capabilities: ['Cashflow', 'Expense tagging', 'Tax reserves', 'Subscription audit'],
    initials: 'PN', tint: '#4B3E66', custom: false,
  },
  {
    id: 'vera', name: 'Vera', specialty: 'Research & Strategy Lead', domain: 'Software Consulting', status: 'in-meeting',
    bio: 'Synthesizes benchmarks, market research, technical comparisons, and written briefs.',
    activity: 'In Morning architecture triage.',
    capabilities: ['Deep research', 'Benchmarks', 'Document drafting', 'Competitive analysis'],
    initials: 'VR', tint: '#5A4336', custom: false,
  },
  {
    id: 'milo', name: 'Milo', specialty: 'Ops & Automation Engineer', domain: 'Scheduled Work', status: 'ready',
    bio: 'Runs recurring jobs, repo hygiene, backups, and release readiness checks on schedule.',
    activity: 'Standing by for hygiene run.',
    capabilities: ['Cron schedules', 'Backups', 'Release gates', 'Audit logs'],
    initials: 'ML', tint: '#255243', custom: false,
  },
];

describe('AgentsPage directory, filters and custom agent creation (slice 021)', () => {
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

  afterEach(() => {
    http.verify();
  });

  it('renders all 8 seeded specialists with initials, specialty, status badge, bio, 4 capabilities, domain and Chat button (L2-025 AC1)', () => {
    const fixture = TestBed.createComponent(AgentsPage);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    const cards = Array.from(el.querySelectorAll('[data-testid="agent-card"]'));
    expect(cards.length).toBe(8);
    expect(cards.map((c) => c.getAttribute('data-agent'))).toEqual([
      'tutti-bot', 'atlas', 'luma', 'clara', 'nora', 'penn', 'vera', 'milo',
    ]);

    for (const card of cards) {
      expect(card.querySelectorAll('.tag').length).toBe(4);
      expect(card.querySelector('button[aria-label^="Chat with "]')).toBeTruthy();
      expect(card.querySelector('tutti-badge')?.textContent?.trim()).toMatch(/^(Active|In meeting|Ready)$/);
    }
  });

  it('filters to only Photography agents when Photography pill is selected and marks pill active (L2-025 AC2)', () => {
    const fixture = TestBed.createComponent(AgentsPage);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    const photoPill = Array.from(el.querySelectorAll('tutti-filter-chips button')).find(
      (b) => b.textContent?.trim() === 'Photography',
    ) as HTMLButtonElement;
    photoPill.click();
    fixture.detectChanges();

    const cards = el.querySelectorAll('[data-testid="agent-card"]');
    expect(cards.length).toBe(1);
    expect(cards[0].getAttribute('data-agent')).toBe('luma');
    expect(photoPill.getAttribute('aria-pressed')).toBe('true');
  });

  it('shows no-results empty state with one-click reset to All when filter matches zero agents (L2-025 AC3)', () => {
    store.agents.set(SEEDED_AGENTS.filter((a) => a.domain !== 'Photography'));
    const fixture = TestBed.createComponent(AgentsPage);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    const photoPill = Array.from(el.querySelectorAll('tutti-filter-chips button')).find(
      (b) => b.textContent?.trim() === 'Photography',
    ) as HTMLButtonElement;
    photoPill.click();
    fixture.detectChanges();

    expect(el.querySelectorAll('[data-testid="agent-card"]').length).toBe(0);
    expect(el.textContent).toContain('No matching agents');

    const resetBtn = Array.from(el.querySelectorAll('tutti-state-frame button')).find(
      (b) => b.textContent?.trim() === 'Show all agents',
    ) as HTMLButtonElement;
    resetBtn.click();
    fixture.detectChanges();

    expect(el.querySelectorAll('[data-testid="agent-card"]').length).toBe(7);
  });

  it('navigates to Chat with Clara selected when Chat is clicked on Clara (L2-025 AC4)', async () => {
    const navSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const fixture = TestBed.createComponent(AgentsPage);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    const chatBtn = el.querySelector('button[aria-label="Chat with Clara"]') as HTMLButtonElement;
    chatBtn.click();
    await fixture.whenStable();

    expect(store.selectedAgentId()).toBe('clara');
    expect(store.activeConversationId()).toBeNull();
    expect(navSpy).toHaveBeenCalledWith(['/chat']);
  });

  it('creates custom agent Theo via API, appends to store, closes form and shows toast (L2-026 AC1)', async () => {
    const fixture = TestBed.createComponent(AgentsPage);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    const openBtn = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('New specialist agent'),
    ) as HTMLButtonElement;
    openBtn.click();
    fixture.detectChanges();

    const nameInput = el.querySelector('#agent-name') as HTMLInputElement;
    const specInput = el.querySelector('#agent-specialty') as HTMLInputElement;
    nameInput.value = 'Theo';
    nameInput.dispatchEvent(new Event('input'));
    specInput.value = 'Client Proposals';
    specInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const form = el.querySelector('[data-testid="new-agent-form"]') as HTMLFormElement;
    form.dispatchEvent(new Event('submit', { cancelable: true }));
    fixture.detectChanges();

    const req = http.expectOne('/api/agents');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      name: 'Theo',
      specialty: 'Client Proposals',
      domain: 'Software Consulting',
    });

    req.flush({
      id: 'theo',
      name: 'Theo',
      specialty: 'Client Proposals',
      domain: 'Software Consulting',
      status: 'ready',
      bio: 'Custom specialist focused on Client Proposals for Software Consulting.',
      activity: 'Ready for a first assignment.',
      capabilities: ['Client Proposals'],
      initials: 'TH',
      tint: '#24344D',
      custom: true,
    } satisfies Agent);

    await new Promise((resolve) => setTimeout(resolve, 0));
    await fixture.whenStable();
    fixture.detectChanges();

    expect(el.querySelector('[data-testid="new-agent-form"]')).toBeNull();
    expect(store.agents().length).toBe(9);
    expect(store.agents()[8].initials).toBe('TH');
    expect(el.querySelectorAll('[data-testid="agent-card"]').length).toBe(9);
  });

  it('shows inline validation errors for blank and over-limit name or specialty without posting (L2-026 AC2, L2-032 AC3)', () => {
    const fixture = TestBed.createComponent(AgentsPage);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    const openBtn = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('New specialist agent'),
    ) as HTMLButtonElement;
    openBtn.click();
    fixture.detectChanges();

    const form = el.querySelector('[data-testid="new-agent-form"]') as HTMLFormElement;
    form.dispatchEvent(new Event('submit', { cancelable: true }));
    fixture.detectChanges();

    expect(el.querySelector('#agent-name-err')?.textContent).toContain('Enter an agent name.');
    expect(el.querySelector('#agent-specialty-err')?.textContent).toContain('Enter a specialty.');
    http.expectNone('/api/agents');

    const nameInput = el.querySelector('#agent-name') as HTMLInputElement;
    const specInput = el.querySelector('#agent-specialty') as HTMLInputElement;
    nameInput.value = 'A'.repeat(41);
    nameInput.dispatchEvent(new Event('input'));
    specInput.value = 'B'.repeat(61);
    specInput.dispatchEvent(new Event('input'));
    form.dispatchEvent(new Event('submit', { cancelable: true }));
    fixture.detectChanges();

    expect(el.querySelector('#agent-name-err')?.textContent).toContain('40 characters');
    expect(el.querySelector('#agent-specialty-err')?.textContent).toContain('60 characters');
    http.expectNone('/api/agents');
  });

  it('filters 100 agents by domain within <= 150ms (p95) (L2-036)', () => {
    const domains = ['Software Consulting', 'Photography', 'Wife and Kids · Shopping', 'Health · Nutrition', 'Finance and Saving'];
    const hundred: Agent[] = Array.from({ length: 100 }, (_, i) => ({
      id: `agent-${i}`,
      name: `Agent ${i}`,
      specialty: `Specialty ${i}`,
      domain: domains[i % domains.length],
      status: 'ready',
      bio: `Bio for agent ${i}.`,
      activity: 'Ready.',
      capabilities: ['Cap 1', 'Cap 2', 'Cap 3', 'Cap 4'],
      initials: 'AG',
      tint: '#24344D',
      custom: true,
    }));
    store.agents.set(hundred);

    const fixture = TestBed.createComponent(AgentsPage);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const photoPill = Array.from(el.querySelectorAll('tutti-filter-chips button')).find(
      (b) => b.textContent?.trim() === 'Photography',
    ) as HTMLButtonElement;
    const softwarePill = Array.from(el.querySelectorAll('tutti-filter-chips button')).find(
      (b) => b.textContent?.trim() === 'Software Consulting',
    ) as HTMLButtonElement;

    // Warm up the Angular view once before timing steady-state domain filtering.
    photoPill.click();
    fixture.detectChanges();
    expect(el.querySelectorAll('[data-testid="agent-card"]').length).toBe(20);

    const samples: number[] = [];
    for (let i = 0; i < 10; i++) {
      const start = performance.now();
      (i % 2 === 0 ? softwarePill : photoPill).click();
      fixture.detectChanges();
      samples.push(performance.now() - start);
    }
    samples.sort((a, b) => a - b);
    const p95 = samples[Math.floor(samples.length * 0.95) - 1] ?? samples[samples.length - 1];
    expect(el.querySelectorAll('[data-testid="agent-card"]').length).toBe(20);
    expect(p95).toBeLessThanOrEqual(150);
  });
});
