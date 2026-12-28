// Traces to: L2-020, L2-021, L2-037, L2-038
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { TuttiNavRailComponent } from '@tutti/ui';
import { activeNavId, buildNav } from '../../core/nav';
import { Agent, Conversation, FamilyMember, LifeArea, Task } from '../../core/models';
import { WorkspaceStore } from '../../core/workspace-store';
import { FamilyMemberPage } from './family-member.page';
import { LifeAreaPage } from './life-area.page';
import { LifeStackPage } from './life-stack.page';

@Component({ selector: 'hq-dummy-chat', template: '' })
class DummyChatPage {}

const SEED_AGENTS: Agent[] = [
  {
    id: 'clara',
    name: 'Clara',
    specialty: 'Family & Household Coordinator',
    domain: 'Wife and Kids · Shopping',
    status: 'ready',
    bio: 'Keeps family calendars tidy.',
    activity: 'Ready.',
    capabilities: ['Family planning'],
    initials: 'CL',
    tint: '#3D5A6C',
    custom: false,
  },
];

const SEED_AREAS: LifeArea[] = [
  {
    id: 'wife-and-kids',
    name: 'Wife and Kids',
    tagline: 'Family rhythm, date nights, school events, and shared plans',
    category: 'Family',
    agentId: 'clara',
    highlightLabel: 'This weekend',
    highlightValue: 'Skating + Sunday brunch',
    nextMilestone: 'Anniversary dinner booking · Jan 14',
    quickPrompts: ['Draft a shared weekend plan'],
    tasks: [
      { id: 'wk1', text: 'Confirm babysitter', done: true, due: 'Done' },
      { id: 'wk2', text: 'Check skates', done: false, due: 'Thu' },
    ],
  },
];

const SEED_MEMBERS: FamilyMember[] = [
  {
    id: 'vanessa-brown',
    name: 'Vanessa Brown',
    roleLabel: 'Wife',
    shortMeta: 'Wife',
    age: null,
    initials: 'VB',
    tint: '#B84A39',
    agentId: 'clara',
    highlightLabel: 'Next up',
    highlightValue: 'Friday date night · 19:30',
    nextMilestone: 'Anniversary dinner booking · Jan 14',
    quickPrompts: ['Suggest 3 intimate Toronto dinner spots'],
    tasks: [
      { id: 'vb1', text: 'Confirm babysitter', done: true, due: 'Done' },
      { id: 'vb2', text: 'Finalize anniversary dinner', done: false, due: 'Wed' },
      { id: 'vb3', text: 'Review March Break cabin shortlist', done: false, due: 'Sun' },
    ],
  },
  {
    id: 'olivia-brown',
    name: 'Olivia Brown',
    roleLabel: 'Daughter · 10 years old',
    shortMeta: '10',
    age: 10,
    initials: 'OB',
    tint: '#3D5A6C',
    agentId: 'clara',
    highlightLabel: 'This week',
    highlightValue: 'Skating + winter reading',
    nextMilestone: 'Winter term returns · Jan 4',
    quickPrompts: ['Recommend 5 chapter books'],
    tasks: [
      { id: 'ob1', text: 'Check skates & winter gloves', done: false, due: 'Fri' },
      { id: 'ob2', text: 'Pick next chapter book series', done: false, due: 'Thu' },
      { id: 'ob3', text: 'Confirm after-school schedule', done: true, due: 'Done' },
    ],
  },
  {
    id: 'makayla-brown',
    name: 'Makayla Brown',
    roleLabel: 'Daughter · 6 years old',
    shortMeta: '6',
    age: 6,
    initials: 'MB',
    tint: '#1E7A56',
    agentId: 'clara',
    highlightLabel: 'This week',
    highlightValue: 'Learn-to-skate + crafts',
    nextMilestone: 'Winter term returns · Jan 4',
    quickPrompts: ['Suggest 5 creative rainy-day craft ideas'],
    tasks: [
      { id: 'mb1', text: 'Pick up waterproof mittens', done: false, due: 'Fri' },
      { id: 'mb2', text: 'Set up art & craft kit', done: false, due: 'Tomorrow' },
      { id: 'mb3', text: 'RSVP to playdate', done: true, due: 'Done' },
    ],
  },
];

function flushMicrotasks(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

describe('Wife and Kids nested family member workspaces (slice 017)', () => {
  let httpMock: HttpTestingController;
  let store: WorkspaceStore;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LifeStackPage, LifeAreaPage, FamilyMemberPage, TuttiNavRailComponent, DummyChatPage],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([
          { path: 'life-stack', component: LifeStackPage },
          { path: 'life-stack/wife-and-kids/:memberId', component: FamilyMemberPage },
          { path: 'life-stack/:areaId', component: LifeAreaPage },
          { path: 'chat', component: DummyChatPage },
        ]),
      ],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    store = TestBed.inject(WorkspaceStore);
    router = TestBed.inject(Router);

    store.status.set('ready');
    store.agents.set(structuredClone(SEED_AGENTS));
    store.lifeAreas.set(structuredClone(SEED_AREAS));
    store.familyMembers.set(structuredClone(SEED_MEMBERS));
    store.sharedFamilyWeek.set([
      { id: 'sfw-1', timeLabel: 'Sat 09:30', title: 'Dance — Ballet & Jazz', subtitle: 'Makayla · Studio Mouvement', category: 'lessons', detail: 'Pack slippers.' },
      { id: 'sfw-2', timeLabel: 'Sat 13:30', title: 'Evergreen Brick Works Winter Rink', subtitle: 'All 4 · 550 Bayview Ave', category: 'together', detail: '' },
      { id: 'sfw-3', timeLabel: 'Tue 16:30', title: 'Swimming — AquaTots', subtitle: 'Olivia & Makayla', category: 'lessons', detail: '' },
      { id: 'sfw-4', timeLabel: 'Wed 16:00', title: 'Gymnastics — Junior Foundations', subtitle: 'Makayla', category: 'lessons', detail: '' },
      { id: 'sfw-5', timeLabel: 'Thu 17:30', title: 'Volleyball — U11 Winter Clinic', subtitle: 'Olivia', category: 'lessons', detail: '' },
      { id: 'sfw-6', timeLabel: 'Sun 10:30', title: 'Sunday Family Brunch', subtitle: 'All 4', category: 'together', detail: '' },
    ]);
    store.lifeAreaEntries.set([
      { id: 'ob-1', areaId: 'olivia-brown', category: 'lessons', title: 'Volleyball — U11 Winter Clinic', subtitle: 'Thu 17:30', primaryMetric: 'Active', secondaryMetric: '', numericValue: 0, secondaryNumericValue: 0, status: 'Active', checked: false, detail: '', dateLabel: '' },
      { id: 'ob-2', areaId: 'olivia-brown', category: 'lessons', title: 'Swimming — Level 6', subtitle: 'Tue 16:30', primaryMetric: 'Jan $0 free', secondaryMetric: '', numericValue: 0, secondaryNumericValue: 0, status: 'Active', checked: false, detail: '', dateLabel: '' },
      { id: 'ob-3', areaId: 'olivia-brown', category: 'gear', title: 'Youth knee pads', subtitle: 'Size Y4', primaryMetric: 'To buy', secondaryMetric: '', numericValue: 0, secondaryNumericValue: 0, status: 'To buy', checked: false, detail: '', dateLabel: '' },
      { id: 'ob-4', areaId: 'olivia-brown', category: 'school', title: 'Percy Jackson reading', subtitle: 'Ch 9 of 20', primaryMetric: 'In progress', secondaryMetric: '', numericValue: 0, secondaryNumericValue: 0, status: 'In progress', checked: false, detail: '', dateLabel: '' },
      { id: 'ob-5', areaId: 'olivia-brown', category: 'school', title: 'Winter term returns', subtitle: 'Jan 4', primaryMetric: 'Jan 4', secondaryMetric: '', numericValue: 0, secondaryNumericValue: 0, status: 'Upcoming', checked: false, detail: '', dateLabel: '' },
      { id: 'ob-6', areaId: 'olivia-brown', category: 'gear', title: 'Skates sharpened', subtitle: 'Size Y3', primaryMetric: 'Ready', secondaryMetric: '', numericValue: 0, secondaryNumericValue: 0, status: 'Done', checked: true, detail: '', dateLabel: '' },
    ]);
    store.conversations.set([]);
    store.conversationTotal.set(0);
  });

  afterEach(() => {
    httpMock.verify();
  });

  // L2-020 AC1
  it('renders Vanessa Brown (Wife), Olivia Brown (10), and Makayla Brown (6) nested beneath Wife and Kids in left rail', async () => {
    const fixture = TestBed.createComponent(TuttiNavRailComponent);
    fixture.componentRef.setInput('items', buildNav(SEED_AREAS, SEED_MEMBERS));
    fixture.componentRef.setInput('activeId', activeNavId('/life-stack/wife-and-kids/makayla-brown'));
    fixture.detectChanges();

    const memberLinks = Array.from(fixture.nativeElement.querySelectorAll('.hq-rail__member')) as HTMLAnchorElement[];
    expect(memberLinks.length).toBe(3);
    expect(memberLinks.map((a) => a.textContent?.replace(/\s+/g, ' ').trim())).toEqual([
      'Vanessa BrownWife',
      'Olivia Brown10',
      'Makayla Brown6',
    ]);
    expect(memberLinks[2].getAttribute('aria-current')).toBe('page');
    expect(memberLinks[0].getAttribute('aria-current')).toBeNull();
    expect(memberLinks[1].getAttribute('aria-current')).toBeNull();
  });

  // L2-020 AC2, L2-038 AC3
  it('renders sibling non-nested quick-jump family chips on Wife and Kids overview card', () => {
    const fixture = TestBed.createComponent(LifeStackPage);
    fixture.detectChanges();

    const familyCard = fixture.nativeElement.querySelector('[data-area="wife-and-kids"]') as HTMLElement;
    expect(familyCard).not.toBeNull();
    expect(familyCard.tagName.toLowerCase()).toBe('article');
    expect(familyCard.querySelectorAll('a a, a button, button a, button button').length).toBe(0);

    const chips = Array.from(familyCard.querySelectorAll('.hq-member-chip')) as HTMLAnchorElement[];
    expect(chips.map((c) => c.getAttribute('data-member'))).toEqual([
      'vanessa-brown',
      'olivia-brown',
      'makayla-brown',
    ]);
    expect(chips[1].getAttribute('aria-label')).toBe('Olivia 10');
    expect(chips[1].querySelector('.hq-member-chip__age')?.textContent?.trim()).toBe('10');
  });

  // L2-020 AC3
  it('renders 3 member cards above the summary strip with exact initials, roles, Vanessa balance, and kid open counts', () => {
    store.vanessaEntries.set([
      { id: 'tx-10', kind: 'loan', seq: 10, monthGroup: 'December 2026', dateLabel: 'Dec 26', title: 'Lent', amount: 528, method: 'e-Transfer', settled: false },
    ]);
    const fixture = TestBed.createComponent(LifeAreaPage);
    fixture.componentRef.setInput('areaId', 'wife-and-kids');
    fixture.detectChanges();

    const cards = Array.from(fixture.nativeElement.querySelectorAll('.hq-member-card')) as HTMLElement[];
    expect(cards.length).toBe(3);

    expect(cards[0].querySelector('.hq-member-avatar')?.textContent?.trim()).toBe('VB');
    expect(cards[1].querySelector('.hq-member-avatar')?.textContent?.trim()).toBe('OB');
    expect(cards[2].querySelector('.hq-member-avatar')?.textContent?.trim()).toBe('MB');

    expect(cards[0].querySelector('.hq-member-avatar--vanessa')).not.toBeNull();
    expect(cards[1].querySelector('.hq-member-avatar--olivia')).not.toBeNull();
    expect(cards[2].querySelector('.hq-member-avatar--makayla')).not.toBeNull();

    expect(cards[0].querySelector('[data-testid="vanessa-balance"]')?.textContent?.trim()).toBe('$528.00');
    expect(cards.slice(1).map((c) => c.querySelector('[data-testid="member-lessons"]')?.textContent?.trim())).toEqual([
      'Tue · Thu',
      'Tue · Wed · Sat',
    ]);
    expect(fixture.nativeElement.querySelectorAll('[data-testid="shared-week-row"]').length).toBe(5);
    expect(fixture.nativeElement.textContent).toContain('1–5 of 6');
  });

  // L2-021 AC1, AC3
  it('renders Makayla Brown breadcrumb, compact weekly-rhythm hero, and role/age subtitle without Clara agent or chat UI', () => {
    const fixture = TestBed.createComponent(FamilyMemberPage);
    fixture.componentRef.setInput('memberId', 'makayla-brown');
    fixture.detectChanges();

    const crumbs = Array.from(fixture.nativeElement.querySelectorAll('.hq-breadcrumb a')) as HTMLAnchorElement[];
    expect(crumbs.map((a) => a.textContent?.trim())).toEqual(['Life Stack', 'Wife and Kids']);
    expect(fixture.nativeElement.querySelector('h1')?.textContent?.trim()).toBe('Makayla Brown');
    expect(fixture.nativeElement.textContent).toContain('Daughter · 6 years old');
    expect(fixture.nativeElement.textContent).toContain('Tue Swim · Wed Gym · Sat Dance');
    expect(fixture.nativeElement.textContent).not.toContain('Chat with Clara');
    expect(fixture.nativeElement.textContent).not.toContain('Dedicated agent');
    expect(fixture.nativeElement.textContent).not.toContain('Ask Clara');
    expect(fixture.nativeElement.querySelector('.hq-hero-compact')).not.toBeNull();
  });

  // L2-021 AC2, L2-037 AC1
  it('adds and filters tracked items inside Olivia Brown workspace', async () => {
    const fixture = TestBed.createComponent(FamilyMemberPage);
    fixture.componentRef.setInput('memberId', 'olivia-brown');
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('1–5 of 6');
    expect(fixture.nativeElement.textContent).toContain('Tue Swim · Thu Volleyball');

    // Filter to Gear
    const gearBtn = Array.from(fixture.nativeElement.querySelectorAll('.hq-dueq-filter') as NodeListOf<HTMLButtonElement>)
      .find((b) => b.textContent?.trim() === 'Gear')!;
    gearBtn.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('[data-testid="kid-tracker-row"]').length).toBe(2);

    // Add item
    (fixture.nativeElement.querySelector('[data-testid="kid-add-btn"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('#kid-item-title-olivia-brown') as HTMLInputElement;
    input.value = 'Pack library books for Thursday';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    (fixture.nativeElement.querySelector('[data-testid="kid-add-form"]') as HTMLFormElement).dispatchEvent(new Event('submit'));

    const req = httpMock.expectOne('/api/life-areas/olivia-brown/entries');
    expect(req.request.method).toBe('POST');
    req.flush({
      id: 'ob-new',
      areaId: 'olivia-brown',
      category: 'school',
      title: 'Pack library books for Thursday',
      subtitle: '',
      primaryMetric: 'Active',
      secondaryMetric: '',
      numericValue: 0,
      secondaryNumericValue: 0,
      status: 'Active',
      checked: false,
      detail: '',
      dateLabel: '',
    });
    await flushMicrotasks();
    fixture.detectChanges();
    expect(store.entriesForArea('olivia-brown').some((e) => e.title === 'Pack library books for Thursday')).toBe(true);
  });

  // L2-021 AC3
  it('renders no Chat with Clara, Dedicated agent card, or Ask Clara prompts on Vanessa, Olivia, or Makayla pages', () => {
    for (const memberId of ['vanessa-brown', 'olivia-brown', 'makayla-brown']) {
      const fixture = TestBed.createComponent(FamilyMemberPage);
      fixture.componentRef.setInput('memberId', memberId);
      fixture.detectChanges();

      expect(fixture.nativeElement.textContent).not.toContain('Chat with Clara');
      expect(fixture.nativeElement.textContent).not.toContain('Dedicated agent');
      expect(fixture.nativeElement.textContent).not.toContain('Ask Clara');
      expect(fixture.nativeElement.querySelector('.hq-prompt-btn')).toBeNull();
      expect(fixture.nativeElement.querySelector('.hq-split-15')).toBeNull();
      if (memberId === 'vanessa-brown') {
        expect(fixture.nativeElement.querySelector('.hq-hero-compact')).toBeNull();
        expect(fixture.nativeElement.querySelector('hq-dueq-ledger')).not.toBeNull();
        expect(fixture.nativeElement.querySelector('hq-oggio-outings')).not.toBeNull();
      } else {
        expect(fixture.nativeElement.querySelector('.hq-hero-compact')).not.toBeNull();
      }
    }
  });

  // L2-037
  it('renders empty state when family member slug is unknown', () => {
    const fixture = TestBed.createComponent(FamilyMemberPage);
    fixture.componentRef.setInput('memberId', 'does-not-exist');
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Family member not found');
    expect(fixture.nativeElement.querySelector('a[href="/life-stack/wife-and-kids"]')).not.toBeNull();
  });
});
