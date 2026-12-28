// Traces to: L2-018, L2-019, L2-032, L2-037
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router, provideRouter } from '@angular/router';
import { TuttiThemeService, TuttiToastService } from '@tutti/ui';
import { of, throwError } from 'rxjs';
import { Agent, LifeArea, Task } from '../../core/models';
import { WorkspaceApi } from '../../core/workspace-api';
import { WorkspaceStore } from '../../core/workspace-store';
import { LifeAreaPage } from './life-area.page';
import { LifeStackPage } from './life-stack.page';

const AGENTS: Agent[] = [
  { id: 'clara', name: 'Clara', initials: 'CL', specialty: 'Family & Life', domain: 'Family', status: 'ready', bio: '', activity: '', capabilities: [], tint: '#d4745c', custom: false },
  { id: 'luma', name: 'Luma', initials: 'LU', specialty: 'Photography Studio', domain: 'Photography', status: 'active', bio: '', activity: '', capabilities: [], tint: '#c9883a', custom: false },
  { id: 'atlas', name: 'Atlas', initials: 'AT', specialty: 'Principal Software Architect', domain: 'Consulting', status: 'active', bio: '', activity: '', capabilities: [], tint: '#4a7a96', custom: false },
  { id: 'nora', name: 'Nora', initials: 'NO', specialty: 'Health & Nutrition', domain: 'Health', status: 'ready', bio: '', activity: '', capabilities: [], tint: '#4f8564', custom: false },
  { id: 'penn', name: 'Penn', initials: 'PE', specialty: 'Finance & Tax', domain: 'Finance', status: 'ready', bio: '', activity: '', capabilities: [], tint: '#6f7480', custom: false },
];

function makeAreas(): LifeArea[] {
  return [
    { id: 'wife-and-kids', name: 'Wife and Kids', tagline: 'Family rhythm', category: 'Family', agentId: 'clara', highlightLabel: 'This weekend', highlightValue: 'Skating', nextMilestone: 'Anniversary dinner', quickPrompts: [], tasks: [{ id: 'wk1', text: 'Check skates', done: false, due: 'Thu' }] },
    { id: 'projects', name: 'Projects', tagline: 'Open-source repos', category: 'Open Source', agentId: 'atlas', highlightLabel: 'Repositories', highlightValue: '8 repos', nextMilestone: 'Browse issues', quickPrompts: [], tasks: [] },
    { id: 'photography', name: 'Photography', tagline: 'Side hustle', category: 'Side hustle', agentId: 'luma', highlightLabel: 'Active', highlightValue: '3 shoots', nextMilestone: 'Chen gallery', quickPrompts: [], tasks: [{ id: 'ph1', text: 'Export selects', done: false, due: 'Wed' }] },
    { id: 'software-consulting', name: 'Software Consulting', tagline: 'Client architecture', category: 'Career', agentId: 'atlas', highlightLabel: 'Billable', highlightValue: '32.5 / 36 hrs', nextMilestone: 'Review', quickPrompts: [], tasks: [{ id: 'sc1', text: 'PR #418', done: false, due: 'Today' }] },
    { id: 'health', name: 'Health', tagline: 'Strength & cycling', category: 'Vitality', agentId: 'nora', highlightLabel: 'Weekly', highlightValue: '4 / 5 sessions', nextMilestone: 'Zone 2', quickPrompts: [], tasks: [{ id: 'hl1', text: 'Zone 2', done: false, due: 'Tomorrow' }] },
    { id: 'nutrition', name: 'Nutrition', tagline: 'Meal prep', category: 'Fuel', agentId: 'nora', highlightLabel: 'Today', highlightValue: '165g protein', nextMilestone: 'Batch prep', quickPrompts: [], tasks: [{ id: 'nu1', text: 'Plan dinners', done: false, due: 'Sun' }] },
    { id: 'shopping', name: 'Shopping', tagline: 'Groceries & gear', category: 'Logistics', agentId: 'clara', highlightLabel: 'Open', highlightValue: '7 items', nextMilestone: 'Costco run', quickPrompts: [], tasks: [{ id: 'sh1', text: 'Buy salmon', done: false, due: 'Sat' }] },
    { id: 'finance-and-saving', name: 'Finance and Saving', tagline: 'Cashflow & tax', category: 'Wealth', agentId: 'penn', highlightLabel: 'Savings rate', highlightValue: '34.2%', nextMilestone: 'Tax transfer', quickPrompts: [], tasks: [{ id: 'fi1', text: 'Transfer tax', done: false, due: 'Dec 31' }] },
  ];
}

@Component({ template: '' })
class DummyPage {}

function setup(apiOverrides: Partial<Record<keyof WorkspaceApi, unknown>> = {}) {
  const apiMock = {
    addTask: vi.fn((_scope: string, _ownerId: string, text: string) =>
      of<Task>({ id: 'task-new', text, done: false, due: null }),
    ),
    toggleTask: vi.fn((_scope: string, _ownerId: string, taskId: string, done: boolean) =>
      of<Task>({ id: taskId, text: 'Export selects', done, due: 'Wed' }),
    ),
    ...apiOverrides,
  };

  TestBed.configureTestingModule({
    providers: [
      provideRouter([
        { path: 'life-stack', component: LifeStackPage },
        { path: 'life-stack/:areaId', component: LifeAreaPage },
        { path: 'chat', component: DummyPage },
      ]),
      TuttiThemeService,
      TuttiToastService,
      WorkspaceStore,
      { provide: WorkspaceApi, useValue: apiMock },
    ],
  });

  const store = TestBed.inject(WorkspaceStore);
  const toast = TestBed.inject(TuttiToastService);
  const router = TestBed.inject(Router);
  store.agents.set(AGENTS);
  store.lifeAreas.set(makeAreas());
  store.familyMembers.set([
    { id: 'vanessa-brown', name: 'Vanessa Brown', initials: 'VB', roleLabel: 'Wife', shortMeta: 'Wife', tint: 'vanessa', agentId: 'clara', highlightLabel: 'Date night', highlightValue: 'Fri', nextMilestone: 'Dinner', quickPrompts: [], tasks: [] },
    { id: 'olivia-brown', name: 'Olivia Brown', initials: 'OB', roleLabel: 'Daughter', shortMeta: '10', age: 10, tint: 'olivia', agentId: 'clara', highlightLabel: 'School', highlightValue: 'Grade 5', nextMilestone: 'Skating', quickPrompts: [], tasks: [] },
    { id: 'makayla-brown', name: 'Makayla Brown', initials: 'MB', roleLabel: 'Daughter', shortMeta: '6', age: 6, tint: 'makayla', agentId: 'clara', highlightLabel: 'School', highlightValue: 'Grade 1', nextMilestone: 'Story', quickPrompts: [], tasks: [] },
  ]);
  store.status.set('ready');

  return { store, toast, router, apiMock };
}

describe('Life Stack overview and domain routing (Slices 016, 033)', () => {
  // Traces to: L2-018
  it('renders all 8 metric-first domain cards with sibling overlay links and zero nested interactive controls', () => {
    setup();
    const fixture = TestBed.createComponent(LifeStackPage);
    fixture.detectChanges();

    const titles = fixture.nativeElement.querySelectorAll('.hq-domain-card-v2 .hq-domain-card-v2__name');
    expect(Array.from(titles).map((el) => (el as HTMLElement).textContent?.trim())).toEqual([
      'Wife and Kids',
      'Projects',
      'Photography',
      'Software Consulting',
      'Health',
      'Nutrition',
      'Shopping',
      'Finance and Saving',
    ]);

    const cards = Array.from(fixture.nativeElement.querySelectorAll('.hq-domain-card-v2')) as HTMLElement[];
    for (const c of cards) {
      expect(c.querySelectorAll('a a, a button, button a, button button').length).toBe(0);
    }

    const metrics = fixture.nativeElement.querySelectorAll('[data-testid="domain-metric"]');
    expect(metrics.length).toBe(8);
    expect(fixture.nativeElement.textContent).not.toContain('Agent: ');
  });

  // Traces to: L2-018
  it('opens domain detail view when a card overlay link receives Space key', async () => {
    const { router } = setup();
    const fixture = TestBed.createComponent(LifeStackPage);
    fixture.detectChanges();

    const navigateSpy = vi.spyOn(router, 'navigate');
    const photoLink = fixture.debugElement.query(By.css('article[data-area="photography"] .hq-domain-card-v2__overlay'));
    const spaceEvent = new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true });
    photoLink.triggerEventHandler('keydown.space', spaceEvent);
    await fixture.whenStable();

    expect(spaceEvent.defaultPrevented).toBe(true);
    expect(navigateSpy).toHaveBeenCalledWith(['/life-stack', 'photography']);
  });

  // Traces to: L2-018
  it('updates live KPI metric immediately when domain entries change', () => {
    const { store } = setup();
    const fixture = TestBed.createComponent(LifeStackPage);
    fixture.detectChanges();

    store.lifeAreaEntries.set([
      { id: 'ph-live', areaId: 'photography', category: 'booked', title: 'Live shoot', subtitle: '', primaryMetric: '$950.00', secondaryMetric: 'Booked', numericValue: 950, secondaryNumericValue: 475, status: 'Booked', checked: false, detail: '', dateLabel: '' },
    ]);
    fixture.detectChanges();
    expect(
      fixture.nativeElement.querySelector('article[data-area="photography"] [data-testid="domain-metric"]')?.textContent?.trim(),
    ).toBe('$950.00');
  });

  // Traces to: L2-037
  it('reverts optimistic priority toggle and shows danger toast on server failure', async () => {
    const { store, toast } = setup({
      toggleTask: vi.fn(() => throwError(() => new Error('Network error'))),
    });
    const task = store.lifeAreas().find((a) => a.id === 'photography')!.tasks[0];
    await store.toggleAreaTask('photography', task);

    expect(store.lifeAreas().find((a) => a.id === 'photography')!.tasks[0].done).toBe(false);
    expect(toast.toasts().some((t) => t.tone === 'danger' && t.title === 'Could not update task')).toBe(true);
  });

  // Traces to: L2-018, L2-037
  it('renders loading, empty, and error states with Retry on LifeStackPage and LifeAreaPage', () => {
    const { store } = setup();
    const loadSpy = vi.spyOn(store, 'load').mockResolvedValue();
    const fixture = TestBed.createComponent(LifeStackPage);

    store.status.set('loading');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('tutti-state-frame [aria-busy="true"]')?.getAttribute('aria-label')).toBe('Loading Life Stack');

    store.status.set('error');
    store.loadError.set('Backend unavailable');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Could not load Life Stack');
    (fixture.nativeElement.querySelector('tutti-state-frame button') as HTMLButtonElement).click();
    expect(loadSpy).toHaveBeenCalledTimes(1);

    store.status.set('ready');
    store.lifeAreas.set([]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('No domains configured');

    const areaFixture = TestBed.createComponent(LifeAreaPage);
    areaFixture.componentRef.setInput('areaId', 'does-not-exist');
    store.lifeAreas.set(makeAreas());
    areaFixture.detectChanges();
    expect(areaFixture.nativeElement.textContent).toContain('Domain not found');
  });

  // Traces to: L2-019, L2-032
  it('escapes XSS strings in bespoke workspace entries and renders zero agent UI', () => {
    const { store } = setup();
    const xssPayload = '<script>window.__xss=1</script><img src=x onerror=alert(1)>';
    store.lifeAreaEntries.set([
      { id: 'ph-xss', areaId: 'photography', category: 'booked', title: xssPayload, subtitle: '', primaryMetric: '$950.00', secondaryMetric: 'Booked', numericValue: 950, secondaryNumericValue: 475, status: 'Booked', checked: false, detail: '', dateLabel: '' },
    ]);

    const fixture = TestBed.createComponent(LifeAreaPage);
    fixture.componentRef.setInput('areaId', 'photography');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('script')).toBeNull();
    expect(fixture.nativeElement.querySelector('img')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain(xssPayload);
    expect(fixture.nativeElement.textContent).not.toContain('Chat with Luma');
    expect(fixture.nativeElement.textContent).not.toContain('Dedicated agent');
    expect(fixture.nativeElement.textContent).not.toContain('Ask Luma');
  });
});
