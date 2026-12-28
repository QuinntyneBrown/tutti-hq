// Traces to: L2-004, L2-005, L2-006, L2-007, L2-030, L2-037, L2-038
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import axe from 'axe-core';
import { vi } from 'vitest';
import {
  TUTTI_TOAST_DURATION_MS,
  TuttiDescriptionListComponent,
  TuttiListComponent,
  TuttiNavItem,
  TuttiNavRailComponent,
  TuttiPaginationComponent,
  TuttiProgressBarComponent,
  TuttiSkeletonComponent,
  TuttiSkipLinkComponent,
  TuttiSpinnerComponent,
  TuttiStateFrameComponent,
  TuttiTableComponent,
  TuttiTabsComponent,
  TuttiToastHostComponent,
  TuttiToastService,
  TuttiTopBarComponent,
} from '../public-api';

const SAMPLE_NAV: TuttiNavItem[] = [
  { id: 'dashboard', label: 'Dashboard', link: '/dashboard', icon: 'dashboard' },
  {
    id: 'life-stack',
    label: 'Life Stack',
    link: '/life-stack',
    icon: 'layers',
    children: [
      {
        id: 'area:wife-and-kids',
        label: 'Wife and Kids',
        link: '/life-stack/wife-and-kids',
        icon: 'heart',
        children: [
          { id: 'member:vanessa-brown', label: 'Vanessa Brown', link: '/life-stack/wife-and-kids/vanessa-brown', meta: 'Wife', dot: 'vanessa' },
          { id: 'member:olivia-brown', label: 'Olivia Brown', link: '/life-stack/wife-and-kids/olivia-brown', meta: '10', dot: 'olivia' },
          { id: 'member:makayla-brown', label: 'Makayla Brown', link: '/life-stack/wife-and-kids/makayla-brown', meta: '6', dot: 'makayla' },
        ],
      },
      { id: 'area:photography', label: 'Photography', link: '/life-stack/photography', icon: 'camera' },
      { id: 'area:software-consulting', label: 'Software Consulting', link: '/life-stack/software-consulting', icon: 'code' },
      { id: 'area:health', label: 'Health', link: '/life-stack/health', icon: 'activity' },
      { id: 'area:nutrition', label: 'Nutrition', link: '/life-stack/nutrition', icon: 'apple' },
      { id: 'area:shopping', label: 'Shopping', link: '/life-stack/shopping', icon: 'bag' },
      { id: 'area:finance-and-saving', label: 'Finance and Saving', link: '/life-stack/finance-and-saving', icon: 'wallet' },
    ],
  },
  { id: 'chat', label: 'Chat', link: '/chat', icon: 'chat' },
  { id: 'documents', label: 'Documents', link: '/documents', icon: 'file' },
  { id: 'videos', label: 'Videos', link: '/videos', icon: 'video' },
  { id: 'settings', label: 'Settings', link: '/settings', icon: 'settings' },
  { id: 'agents', label: 'Agents', link: '/agents', icon: 'bot' },
];

describe('@tutti/ui workspace shell primitives (slice 005)', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TuttiSkipLinkComponent,
        TuttiTopBarComponent,
        TuttiNavRailComponent,
        TuttiTabsComponent,
        TuttiPaginationComponent,
        TuttiSkeletonComponent,
        TuttiSpinnerComponent,
        TuttiProgressBarComponent,
        TuttiToastHostComponent,
        TuttiStateFrameComponent,
        TuttiListComponent,
        TuttiDescriptionListComponent,
        TuttiTableComponent,
      ],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  afterEach(() => {
    vi.useRealTimers();
    const toasts = TestBed.inject(TuttiToastService);
    toasts.toasts().forEach((t) => toasts.dismiss(t.id));
  });

  it('renders TuttiTopBar with QB avatar aria-label="Quinntyne Brown" and emits home/theme/menu events (L2-004 AC1-AC3)', () => {
    const fixture = TestBed.createComponent(TuttiTopBarComponent);
    fixture.componentRef.setInput('operatorName', 'Quinntyne Brown');
    fixture.componentRef.setInput('theme', 'light');
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const avatar = el.querySelector('.hq-user-avatar');
    expect(avatar?.textContent?.trim()).toBe('QB');
    expect(avatar?.getAttribute('aria-label')).toBe('Quinntyne Brown');

    let homeCalls = 0;
    let themeCalls = 0;
    let menuCalls = 0;
    fixture.componentInstance.home.subscribe(() => homeCalls++);
    fixture.componentInstance.themeToggle.subscribe(() => themeCalls++);
    fixture.componentInstance.menuToggle.subscribe(() => menuCalls++);

    el.querySelector<HTMLButtonElement>('.hq-brand')?.click();
    el.querySelector<HTMLButtonElement>('.hq-theme-btn')?.click();
    el.querySelector<HTMLButtonElement>('.hq-topbar__menu')?.click();

    expect(homeCalls).toBe(1);
    expect(themeCalls).toBe(1);
    expect(menuCalls).toBe(1);
  });

  it('renders 7 sections in order with Life Stack and Wife and Kids expanded and Dashboard active (L2-005 AC1, AC3, L2-043 AC3)', () => {
    const fixture = TestBed.createComponent(TuttiNavRailComponent);
    fixture.componentRef.setInput('items', SAMPLE_NAV);
    fixture.componentRef.setInput('activeId', 'dashboard');
    fixture.componentRef.setInput('recents', [{ id: 'c1', title: 'Morning briefing', time: '08:15' }]);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const topLinks = Array.from(el.querySelectorAll<HTMLElement>('.hq-rail > a.hq-rail__link, .hq-rail > div > .hq-rail__group-row > a.hq-rail__link'));
    expect(topLinks.map((a) => a.textContent?.trim())).toEqual([
      'Dashboard',
      'Life Stack',
      'Chat',
      'Documents',
      'Videos',
      'Settings',
      'Agents',
    ]);
    expect(topLinks[0].getAttribute('aria-current')).toBe('page');
    expect(el.querySelector('#rail-life-stack')?.hasAttribute('hidden')).toBe(false);
    expect(el.querySelector('#rail-area\\:wife-and-kids')?.hasAttribute('hidden')).toBe(false);
  });

  it('collapses Life Stack domains and updates chevron aria-label to "Expand Life Stack" (L2-005 AC2)', () => {
    const fixture = TestBed.createComponent(TuttiNavRailComponent);
    fixture.componentRef.setInput('items', SAMPLE_NAV);
    fixture.componentRef.setInput('activeId', 'dashboard');
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const chevron = el.querySelector<HTMLButtonElement>('button[aria-controls="rail-life-stack"]')!;
    expect(chevron.getAttribute('aria-label')).toBe('Collapse Life Stack');
    expect(chevron.getAttribute('aria-expanded')).toBe('true');

    chevron.click();
    fixture.detectChanges();

    expect(chevron.getAttribute('aria-label')).toBe('Expand Life Stack');
    expect(chevron.getAttribute('aria-expanded')).toBe('false');
    expect(el.querySelector('#rail-life-stack')?.hasAttribute('hidden')).toBe(true);
  });

  it('hides Recents conversation rows while keeping the Recents header visible (L2-006 AC3)', () => {
    const fixture = TestBed.createComponent(TuttiNavRailComponent);
    fixture.componentRef.setInput('items', SAMPLE_NAV);
    fixture.componentRef.setInput('recents', [
      { id: 'c1', title: 'Morning briefing', time: '08:15' },
      { id: 'c2', title: 'Northstar API review', time: 'Yesterday' },
    ]);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const toggle = el.querySelector<HTMLButtonElement>('.hq-rail__recents-toggle')!;
    const list = el.querySelector<HTMLElement>('#rail-recents')!;
    expect(list.hidden).toBe(false);

    toggle.click();
    fixture.detectChanges();

    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(toggle.textContent?.trim()).toBe('Recents');
    expect(list.hidden).toBe(true);
  });

  it('resets routine toast dismiss timer within 3200ms and exposes role="status" / role="alert" (L2-007 AC1-AC3)', () => {
    vi.useFakeTimers();
    const toasts = TestBed.inject(TuttiToastService);
    const fixture = TestBed.createComponent(TuttiToastHostComponent);
    fixture.detectChanges();

    toasts.show('First saved');
    fixture.detectChanges();
    vi.advanceTimersByTime(2000);

    toasts.show('Second saved');
    fixture.detectChanges();
    vi.advanceTimersByTime(2000);
    // Still visible because the timer reset when the second toast arrived
    expect(toasts.toasts().length).toBe(1);
    expect(toasts.toasts()[0].title).toBe('Second saved');

    toasts.danger('Save failed');
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[role="status"]')).toBeTruthy();
    expect(el.querySelector('[role="alert"]')?.textContent).toContain('Save failed');

    vi.advanceTimersByTime(TUTTI_TOAST_DURATION_MS);
    expect(toasts.toasts().every((t) => t.tone === 'danger')).toBe(true);
  });

  it('renders TuttiTabs, TuttiPagination, TuttiSkeleton, TuttiSpinner, TuttiProgressBar, TuttiList, TuttiDescriptionList, and TuttiTable (L2-037, L2-038)', async () => {
    const skip = TestBed.createComponent(TuttiSkipLinkComponent);
    skip.detectChanges();
    expect((skip.nativeElement as HTMLElement).querySelector('a.skip-link')?.getAttribute('href')).toBe('#main');

    const tabs = TestBed.createComponent(TuttiTabsComponent);
    tabs.componentRef.setInput('label', 'Sections');
    tabs.componentRef.setInput('items', [
      { id: 'overview', label: 'Overview' },
      { id: 'activity', label: 'Activity' },
    ]);
    tabs.componentRef.setInput('selectedId', 'overview');
    tabs.detectChanges();
    expect((tabs.nativeElement as HTMLElement).querySelectorAll('[role="tab"]').length).toBe(2);

    const pagination = TestBed.createComponent(TuttiPaginationComponent);
    pagination.componentRef.setInput('page', 2);
    pagination.componentRef.setInput('totalPages', 3);
    pagination.detectChanges();
    expect((pagination.nativeElement as HTMLElement).querySelector('[aria-current="page"]')?.textContent?.trim()).toBe('2');

    const skeleton = TestBed.createComponent(TuttiSkeletonComponent);
    skeleton.componentRef.setInput('variant', 'title');
    skeleton.detectChanges();
    expect((skeleton.nativeElement as HTMLElement).querySelector('.skeleton--title')).toBeTruthy();

    const spinner = TestBed.createComponent(TuttiSpinnerComponent);
    spinner.componentRef.setInput('label', 'Loading workspace');
    spinner.detectChanges();
    expect((spinner.nativeElement as HTMLElement).querySelector('[role="status"]')?.getAttribute('aria-label')).toBe('Loading workspace');

    const progress = TestBed.createComponent(TuttiProgressBarComponent);
    progress.componentRef.setInput('value', 45);
    progress.componentRef.setInput('label', 'Upload progress');
    progress.detectChanges();
    expect((progress.nativeElement as HTMLElement).querySelector('[role="progressbar"]')?.getAttribute('aria-valuenow')).toBe('45');

    const list = TestBed.createComponent(TuttiListComponent);
    list.componentRef.setInput('label', 'Recent items');
    list.componentRef.setInput('items', [{ id: '1', label: 'Item one', meta: '09:00', selected: true }]);
    list.detectChanges();
    expect((list.nativeElement as HTMLElement).querySelector('[aria-selected="true"]')).toBeTruthy();

    const dl = TestBed.createComponent(TuttiDescriptionListComponent);
    dl.componentRef.setInput('items', [{ term: 'Operator', value: 'Quinntyne Brown' }]);
    dl.detectChanges();
    expect((dl.nativeElement as HTMLElement).querySelector('dt')?.textContent?.trim()).toBe('Operator');

    const table = TestBed.createComponent(TuttiTableComponent);
    table.componentRef.setInput('caption', 'Agents');
    table.componentRef.setInput('columns', [
      { key: 'name', label: 'Name' },
      { key: 'status', label: 'Status', mono: true },
    ]);
    table.componentRef.setInput('rows', [{ name: 'Tutti Bot', status: 'Active' }]);
    table.detectChanges();
    expect((table.nativeElement as HTMLElement).querySelectorAll('tbody tr').length).toBe(1);

    const frame = TestBed.createComponent(TuttiStateFrameComponent);
    frame.componentRef.setInput('state', 'error');
    frame.componentRef.setInput('heading', 'Could not load workspace');
    frame.componentRef.setInput('actionLabel', 'Retry');
    frame.detectChanges();
    const results = await axe.run(frame.nativeElement as HTMLElement);
    expect(results.violations).toEqual([]);
  });

  it('supports 4-level collapsible hierarchy with ancestor highlighting and single aria-current (L2-051)', () => {
    const deepNav: TuttiNavItem[] = [
      {
        id: 'life-stack',
        label: 'Life Stack',
        link: '/life-stack',
        icon: 'layers',
        children: [
          {
            id: 'area:projects',
            label: 'Projects',
            link: '/life-stack/projects',
            icon: 'git-branch',
            children: [
              {
                id: 'issues:projects',
                label: 'Issues',
                link: '/life-stack/projects/issues',
                icon: 'list-checks',
                collapsedByDefault: true,
                children: [
                  { id: 'project-issues:tutti-hq', label: 'Tutti HQ', link: '/life-stack/projects/issues/tutti-hq', meta: '0' },
                  { id: 'project-issues:christian-fitness', label: 'Christian Fitness', link: '/life-stack/projects/issues/christian-fitness', meta: '—' },
                ],
              },
            ],
          },
        ],
      },
    ];

    const fixture = TestBed.createComponent(TuttiNavRailComponent);
    fixture.componentRef.setInput('items', deepNav);
    fixture.componentRef.setInput('activeId', 'life-stack');
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const issuesList = el.querySelector<HTMLElement>('#rail-issues\\:projects')!;
    expect(issuesList.hidden).toBe(true);

    // Manually expand Issues
    const issuesChevron = el.querySelector<HTMLButtonElement>('button[aria-controls="rail-issues:projects"]')!;
    issuesChevron.click();
    fixture.detectChanges();
    expect(issuesList.hidden).toBe(false);

    // Navigate deep: single aria-current, all 3 ancestors highlighted
    fixture.componentRef.setInput('activeId', 'project-issues:tutti-hq');
    fixture.detectChanges();

    const currentLinks = el.querySelectorAll('[aria-current="page"]');
    expect(currentLinks.length).toBe(1);
    expect(currentLinks[0].textContent).toContain('Tutti HQ');

    const ancestors = Array.from(el.querySelectorAll('[data-ancestor="true"]')).map((a) => a.textContent?.trim());
    expect(ancestors.some((t) => t?.includes('Life Stack'))).toBe(true);
    expect(ancestors.some((t) => t?.includes('Projects'))).toBe(true);
    expect(ancestors.some((t) => t?.includes('Issues'))).toBe(true);
  });
});
