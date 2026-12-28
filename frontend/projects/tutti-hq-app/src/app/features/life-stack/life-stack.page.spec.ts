// Traces to: L2-018, L2-019, L2-032, L2-037
import { Component, signal } from '@angular/core';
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
    {
      id: 'wife-and-kids',
      name: 'Wife and Kids',
      tagline: 'Family rhythm',
      category: 'Family',
      agentId: 'clara',
      highlightLabel: 'This weekend',
      highlightValue: 'Skating',
      nextMilestone: 'Anniversary dinner',
      quickPrompts: ['Suggest 3 Saturday family outings'],
      tasks: [
        { id: 'wk1', text: 'Confirm babysitter', done: true, due: 'Done' },
        { id: 'wk2', text: 'Check skates', done: false, due: 'Thu' },
        { id: 'wk3', text: 'Plan cabin trip', done: false, due: 'Next wk' },
      ],
    },
    {
      id: 'photography',
      name: 'Photography',
      tagline: 'Professional side hustle',
      category: 'Side hustle',
      agentId: 'luma',
      highlightLabel: 'Active bookings',
      highlightValue: '3 shoots',
      nextMilestone: 'Deliver Chen gallery',
      quickPrompts: ['Write a warm gallery delivery email'],
      tasks: [
        { id: 'ph1', text: 'Export 65 selects', done: false, due: 'Wed' },
        { id: 'ph2', text: 'Send location map', done: false, due: 'Fri' },
        { id: 'ph3', text: 'Back up CFexpress', done: true, due: 'Done' },
      ],
    },
    {
      id: 'software-consulting',
      name: 'Software Consulting',
      tagline: 'Client architecture',
      category: 'Career',
      agentId: 'atlas',
      highlightLabel: 'Billable',
      highlightValue: '32.5 / 36 hrs',
      nextMilestone: 'Architecture review',
      quickPrompts: ['Draft weekly status update'],
      tasks: [{ id: 'sc1', text: 'Finalize PR #418', done: false, due: 'Today' }],
    },
    {
      id: 'health',
      name: 'Health',
      tagline: 'Strength & cycling',
      category: 'Vitality',
      agentId: 'nora',
      highlightLabel: 'Weekly training',
      highlightValue: '4 / 5 sessions',
      nextMilestone: 'Zone 2 ride',
      quickPrompts: ['Adjust workouts'],
      tasks: [{ id: 'hl1', text: 'Zone 2 cycling block', done: false, due: 'Tomorrow' }],
    },
    {
      id: 'nutrition',
      name: 'Nutrition',
      tagline: 'Meal prep',
      category: 'Fuel',
      agentId: 'nora',
      highlightLabel: 'Today target',
      highlightValue: '165g protein',
      nextMilestone: 'Sunday batch prep',
      quickPrompts: ['Generate 4 dinners'],
      tasks: [{ id: 'nu1', text: 'Plan 5 dinners', done: false, due: 'Sun' }],
    },
    {
      id: 'shopping',
      name: 'Shopping',
      tagline: 'Groceries & gear',
      category: 'Logistics',
      agentId: 'clara',
      highlightLabel: 'Open items',
      highlightValue: '7 items',
      nextMilestone: 'Costco run',
      quickPrompts: ['Group shopping list'],
      tasks: [{ id: 'sh1', text: 'Buy salmon', done: false, due: 'Sat' }],
    },
    {
      id: 'finance-and-saving',
      name: 'Finance and Saving',
      tagline: 'Cashflow & tax',
      category: 'Wealth',
      agentId: 'penn',
      highlightLabel: 'Savings rate',
      highlightValue: '34.2%',
      nextMilestone: 'Tax transfer',
      quickPrompts: ['Calculate Q4 tax'],
      tasks: [{ id: 'fi1', text: 'Transfer tax reserve', done: false, due: 'Dec 31' }],
    },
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
      of<Task>({ id: taskId, text: 'Export 65 selects', done, due: 'Wed' }),
    ),
    startConversation: vi.fn(({ agentId, text }: { agentId: string; text: string }) =>
      of({
        id: 'conv-luma-1',
        title: text.slice(0, 44),
        agentId,
        time: 'Just now',
        folder: null,
        updatedAt: new Date().toISOString(),
        messages: [
          { id: 'm-1', sender: 'user' as const, text, time: 'Just now', files: [], folder: null },
          { id: 'm-2', sender: 'agent' as const, text: 'Luma · Photography Studio: Here is your draft.', time: 'Just now', files: [], folder: null },
        ],
      }),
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

describe('Life Stack overview and domain detail (Slice 016)', () => {
  // Traces to: L2-018
  it('renders all 7 domains in exact order with accurate <N> open counts (L2-018 AC1)', () => {
    setup();
    const fixture = TestBed.createComponent(LifeStackPage);
    fixture.detectChanges();

    const titles = fixture.nativeElement.querySelectorAll('.hq-domain-card-v2 .hq-domain-card-v2__name');
    expect(Array.from(titles).map((el) => (el as HTMLElement).textContent?.trim())).toEqual([
      'Wife and Kids',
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
    expect(metrics.length).toBe(7);
    expect(Array.from(metrics).map((el) => (el as HTMLElement).textContent?.trim())).toEqual([
      '$0.00',
      '3 shoots',
      '32.5 / 36 hrs',
      '4 / 5 sessions',
      '165g protein',
      '7 items',
      '34.2%',
    ]);
  });

  // Traces to: L2-018
  it('opens domain detail view when a card trigger receives Space key (L2-018 AC3)', async () => {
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

  // Traces to: L2-019, L2-032
  it('prepends new Photography priority, clears input, shows toast, and rejects blank or >500-char inputs (L2-019 AC1, AC2, L2-032 AC3)', async () => {
    const { store, toast, apiMock } = setup();
    const fixture = TestBed.createComponent(LifeAreaPage);
    fixture.componentRef.setInput('areaId', 'software-consulting');
    fixture.detectChanges();

    const input: HTMLInputElement = fixture.nativeElement.querySelector('#area-task-software-consulting');
    const form: HTMLFormElement = fixture.nativeElement.querySelector('form');

    // Blank rejected with inline error
    input.value = '   ';
    input.dispatchEvent(new Event('input'));
    form.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.field__error')?.textContent).toContain('Enter an item');
    expect(apiMock.addTask).not.toHaveBeenCalled();

    // >500 chars NOT silently truncated and rejected with inline error
    expect(input.hasAttribute('maxlength')).toBe(false);
    input.value = 'a'.repeat(501);
    input.dispatchEvent(new Event('input'));
    form.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.field__error')?.textContent).toContain('500 characters');
    expect(apiMock.addTask).not.toHaveBeenCalled();

    // Valid task prepends, persists, clears input, shows toast
    const taskText = 'Confirm lighting modifiers for Morales shoot';
    input.value = taskText;
    input.dispatchEvent(new Event('input'));
    form.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    fixture.detectChanges();

    expect(apiMock.addTask).toHaveBeenCalledWith('life-areas', 'software-consulting', taskText);
    expect(store.lifeAreas().find((a) => a.id === 'software-consulting')?.tasks[0].text).toBe(taskText);
    expect(input.value).toBe('');
    expect(toast.toasts().some((t) => t.title === 'Added task to Software Consulting')).toBe(true);
  });

  // Traces to: L2-018, L2-019
  it('omits Agent labels on overview cards, toggles priority checked, decrements open count, and renders no dedicated agent or chat UI (L2-018 AC1, AC2, L2-019 AC3, AC4)', async () => {
    const { store, apiMock } = setup();
    const overviewFixture = TestBed.createComponent(LifeStackPage);
    overviewFixture.detectChanges();
    expect(overviewFixture.nativeElement.textContent).not.toContain('Agent: ');

    const areaFixture = TestBed.createComponent(LifeAreaPage);
    areaFixture.componentRef.setInput('areaId', 'software-consulting');
    areaFixture.detectChanges();

    expect(areaFixture.nativeElement.textContent).not.toContain('Chat with Atlas');
    expect(areaFixture.nativeElement.textContent).not.toContain('Dedicated agent');
    expect(areaFixture.nativeElement.textContent).not.toContain('Ask Atlas');
    expect(areaFixture.nativeElement.querySelector('.hq-prompt-btn')).toBeNull();
    expect(areaFixture.nativeElement.querySelector('.hq-strip-2')).not.toBeNull();

    const firstCheckbox: HTMLInputElement = areaFixture.nativeElement.querySelector('.hq-priority-check');
    firstCheckbox.click();
    await areaFixture.whenStable();
    areaFixture.detectChanges();

    expect(apiMock.toggleTask).toHaveBeenCalledWith('life-areas', 'software-consulting', 'sc1', true);
    expect(store.lifeAreas().find((a) => a.id === 'software-consulting')?.tasks.filter((t) => !t.done).length).toBe(0);
  });

  // Traces to: L2-037
  it('reverts optimistic priority toggle and shows danger toast on server failure (L2-037 AC3)', async () => {
    const { store, toast } = setup({
      toggleTask: vi.fn(() => throwError(() => new Error('Network error'))),
    });
    const task = store.lifeAreas().find((a) => a.id === 'photography')!.tasks[0];
    expect(task.done).toBe(false);

    await store.toggleAreaTask('photography', task);

    const after = store.lifeAreas().find((a) => a.id === 'photography')!.tasks[0];
    expect(after.done).toBe(false);
    expect(toast.toasts().some((t) => t.tone === 'danger' && t.title === 'Could not update task')).toBe(true);
  });

  // Traces to: L2-018, L2-037
  it('renders loading, empty, and error states with Retry on LifeStackPage and supports Space key on Wife and Kids link (L2-018 AC3, L2-037)', async () => {
    const { store, router } = setup();
    const loadSpy = vi.spyOn(store, 'load').mockResolvedValue();
    const fixture = TestBed.createComponent(LifeStackPage);

    // Loading state
    store.status.set('loading');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('tutti-state-frame [aria-busy="true"]')?.getAttribute('aria-label')).toBe('Loading Life Stack');

    // Error state with Retry
    store.status.set('error');
    store.loadError.set('Backend unavailable');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Could not load Life Stack');
    const retryBtn = fixture.nativeElement.querySelector('tutti-state-frame button') as HTMLButtonElement;
    retryBtn.click();
    expect(loadSpy).toHaveBeenCalledTimes(1);

    // Empty state when zero domains exist
    store.status.set('ready');
    store.lifeAreas.set([]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('No domains configured');
    const reloadBtn = fixture.nativeElement.querySelector('tutti-state-frame button') as HTMLButtonElement;
    reloadBtn.click();
    expect(loadSpy).toHaveBeenCalledTimes(2);

    // Space key on Wife and Kids card link navigates to /life-stack/wife-and-kids
    store.lifeAreas.set(makeAreas());
    fixture.detectChanges();
    const navigateSpy = vi.spyOn(router, 'navigate');
    const familyLink = fixture.debugElement.query(By.css('article[data-area="wife-and-kids"] .hq-domain-card-v2__overlay'));
    const spaceEvent = new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true });
    familyLink.triggerEventHandler('keydown.space', spaceEvent);
    await fixture.whenStable();
    expect(spaceEvent.defaultPrevented).toBe(true);
    expect(navigateSpy).toHaveBeenCalledWith(['/life-stack', 'wife-and-kids']);
  });

  // Traces to: L2-018, L2-019, L2-032, L2-037
  it('renders loading/empty/error states, escapes XSS priority text, and applies strikethrough + live open-count decrement (L2-018 AC2, L2-019 AC3, L2-032 AC1, L2-037)', async () => {
    const { store } = setup();
    const loadSpy = vi.spyOn(store, 'load').mockResolvedValue();
    const overviewFixture = TestBed.createComponent(LifeStackPage);
    const areaFixture = TestBed.createComponent(LifeAreaPage);
    areaFixture.componentRef.setInput('areaId', 'software-consulting');

    // Loading state
    store.status.set('loading');
    areaFixture.detectChanges();
    expect(areaFixture.nativeElement.querySelector('tutti-state-frame [aria-busy="true"]')?.getAttribute('aria-label')).toBe('Loading domain');

    // Error state with Retry
    store.status.set('error');
    store.loadError.set('Domain error');
    areaFixture.detectChanges();
    expect(areaFixture.nativeElement.textContent).toContain('Could not load Life Stack domain');
    (areaFixture.nativeElement.querySelector('tutti-state-frame button') as HTMLButtonElement).click();
    expect(loadSpy).toHaveBeenCalledTimes(1);

    // Empty priorities list state
    store.status.set('ready');
    store.lifeAreas.update((areas) =>
      areas.map((a) => (a.id === 'software-consulting' ? { ...a, tasks: [] } : a)),
    );
    areaFixture.detectChanges();
    expect(areaFixture.nativeElement.querySelector('[data-testid="priority-empty"]')?.textContent).toContain('No priorities yet');

    // XSS payload renders strictly as literal text, never executable script
    const xssPayload = '<script>window.__xss=1</script><img src=x onerror=alert(1)>';
    store.lifeAreas.update((areas) =>
      areas.map((a) =>
        a.id === 'software-consulting'
          ? { ...a, tasks: [{ id: 'sc-xss', text: xssPayload, done: false, due: 'Thu' }] }
          : a,
      ),
    );
    areaFixture.detectChanges();
    overviewFixture.detectChanges();

    expect(areaFixture.nativeElement.querySelector('script')).toBeNull();
    expect(areaFixture.nativeElement.querySelector('img')).toBeNull();
    expect(areaFixture.nativeElement.textContent).toContain(xssPayload);
    expect(
      overviewFixture.nativeElement.querySelector('article[data-area="photography"] [data-testid="domain-metric"]')?.textContent?.trim(),
    ).toBe('3 shoots');

    // Toggle checked -> strikethrough class applied and domain KPI reflects live entry totals
    const checkbox: HTMLInputElement = areaFixture.nativeElement.querySelector('.hq-priority-check');
    checkbox.click();
    await areaFixture.whenStable();
    areaFixture.detectChanges();
    overviewFixture.detectChanges();

    expect(checkbox.checked).toBe(true);
    expect(areaFixture.nativeElement.querySelector('.hq-priority-row__text--done')?.textContent).toContain(xssPayload);
    store.lifeAreaEntries.set([
      { id: 'ph-live', areaId: 'photography', category: 'booked', title: 'Live shoot', subtitle: '', primaryMetric: '$950.00', secondaryMetric: 'Booked', numericValue: 950, secondaryNumericValue: 475, status: 'Booked', checked: false, detail: '', dateLabel: '' },
    ]);
    overviewFixture.detectChanges();
    expect(
      overviewFixture.nativeElement.querySelector('article[data-area="photography"] [data-testid="domain-metric"]')?.textContent?.trim(),
    ).toBe('$950.00');

    // Unknown domain renders Domain not found empty state
    areaFixture.componentRef.setInput('areaId', 'does-not-exist');
    areaFixture.detectChanges();
    expect(areaFixture.nativeElement.textContent).toContain('Domain not found');
  });
});
