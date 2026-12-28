// Traces to: L2-020, L2-021, L2-044, L2-045
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import {
  DueQLedgerEntry,
  DueQRecurringRule,
  FamilyMember,
  LifeArea,
  OggioForecastDay,
  OggioOuting,
} from '../../core/models';
import { WorkspaceStore } from '../../core/workspace-store';
import { FamilyMemberPage } from './family-member.page';
import { LifeAreaPage } from './life-area.page';

const SEED_ENTRIES: DueQLedgerEntry[] = [
  { id: 'tx-4', kind: 'bill', seq: 4, monthGroup: 'December 2026', dateLabel: 'Dec 5', title: 'Gymnastics — TGI', fullAmount: 84, partnerShare: 42, cycle: 'bi-weekly', kids: ['makayla'], settled: false },
  { id: 'tx-5', kind: 'bill', seq: 5, monthGroup: 'December 2026', dateLabel: 'Dec 12', title: 'Swimming — AquaTots', fullAmount: 168, partnerShare: 84, cycle: 'monthly', kids: ['olivia', 'makayla'], promoNote: '3 mo + 1 free · Month 3 of 3 paid (Jan 12 is $0 free)', settled: false },
  { id: 'tx-6', kind: 'payment', seq: 6, monthGroup: 'December 2026', dateLabel: 'Dec 14', title: 'Payment from Vanessa', amount: 100, method: 'e-Transfer', note: 'Partial payment' },
  { id: 'tx-7', kind: 'bill', seq: 7, monthGroup: 'December 2026', dateLabel: 'Dec 18', title: 'Volleyball — GTA Youth Club', fullAmount: 130, partnerShare: 65, cycle: 'monthly', kids: ['olivia'], settled: false },
  { id: 'tx-8', kind: 'bill', seq: 8, monthGroup: 'December 2026', dateLabel: 'Dec 19', title: 'Gymnastics — TGI', fullAmount: 84, partnerShare: 42, cycle: 'bi-weekly', kids: ['makayla'], settled: false },
  { id: 'tx-9', kind: 'bill', seq: 9, monthGroup: 'December 2026', dateLabel: 'Dec 22', title: 'Dance — Studio Mouvement', fullAmount: 390, partnerShare: 195, cycle: 'quarterly', kids: ['makayla'], settled: false, note: 'Quarterly winter session auto-debit' },
  { id: 'tx-10', kind: 'loan', seq: 10, monthGroup: 'December 2026', dateLabel: 'Dec 26', title: 'Lent to Vanessa — Holiday shopping', amount: 200, method: 'e-Transfer', settled: false, note: 'Sent $200 e-Transfer' },
];

const SEED_RULES: DueQRecurringRule[] = [
  { id: 'rule-gym', activity: 'Gymnastics', provider: 'Toronto Gymnastics International', kids: ['makayla'], cycle: 'bi-weekly', fullAmount: 84, nextDebitDate: 'Jan 2', promoThreePlusOne: null },
  { id: 'rule-swim', activity: 'Swimming', provider: 'AquaTots Swim School', kids: ['olivia', 'makayla'], cycle: 'monthly', fullAmount: 168, nextDebitDate: 'Jan 12', promoThreePlusOne: { paidMonthsCompleted: 3, nextIsFreeMonth: true, summary: '3 mo + 1 free · Jan is $0 free month' } },
];

const TODAY_OUTINGS: OggioOuting[] = [
  { id: 'og-brickworks', title: 'Winter Rink & Family Maker Trail', venue: 'Evergreen Brick Works', area: 'Don Valley', when: '1:30 PM – 3:30 PM', driveMinutes: 14, priceLabel: 'Free', isFree: true, score: '93', confidence: 'Verified', whyItFits: 'Starts after Dance.', agesLabel: 'Ages 4–12', listingUrl: 'https://www.evergreen.ca/evergreen-brick-works/' },
  { id: 'og-harbourfront', title: 'Family Clay & Winter Lantern Studio', venue: 'Harbourfront Centre', area: 'Queens Quay', when: '3:45 PM – 5:00 PM', driveMinutes: 18, priceLabel: '$12', isFree: false, score: '88', confidence: 'Verified', whyItFits: 'Crafts and sculpture.', agesLabel: 'Ages 5–12', listingUrl: 'https://harbourfrontcentre.com/' },
];

const WEEK_FORECAST: OggioForecastDay[] = [
  { id: 'day-sat', dateLabel: 'Today', lessonContext: 'After Dance', outing: TODAY_OUTINGS[0], quietNote: null },
  { id: 'day-tue', dateLabel: 'Tue 31', lessonContext: 'Swimming 16:30', outing: null, quietNote: 'Evening at home after Swimming' },
];

const SEED_AREA: LifeArea = {
  id: 'wife-and-kids',
  name: 'Wife and Kids',
  tagline: 'Family rhythm',
  category: 'Family',
  agentId: 'clara',
  highlightLabel: 'This weekend',
  highlightValue: 'Skating',
  nextMilestone: 'Jan 14',
  quickPrompts: [],
  tasks: [],
};

const SEED_MEMBERS: FamilyMember[] = [
  { id: 'vanessa-brown', name: 'Vanessa Brown', roleLabel: 'Wife', shortMeta: 'Wife', age: null, initials: 'VB', tint: '#B84A39', agentId: 'clara', highlightLabel: 'Next up', highlightValue: 'Friday date night', nextMilestone: 'Jan 14', quickPrompts: [], tasks: [] },
  { id: 'olivia-brown', name: 'Olivia Brown', roleLabel: 'Daughter · 10 years old', shortMeta: '10', age: 10, initials: 'OB', tint: '#3D5A6C', agentId: 'clara', highlightLabel: 'This week', highlightValue: 'Skating', nextMilestone: 'Jan 4', quickPrompts: [], tasks: [{ id: 'ob1', text: 'Check skates', done: false, due: 'Fri' }] },
];

function flushMicrotasks(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

describe('Vanessa Brown DueQ Ledger and Family Outings (slice 027)', () => {
  let httpMock: HttpTestingController;
  let store: WorkspaceStore;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FamilyMemberPage, LifeAreaPage],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    store = TestBed.inject(WorkspaceStore);
    store.status.set('ready');
    store.lifeAreas.set([structuredClone(SEED_AREA)]);
    store.familyMembers.set(structuredClone(SEED_MEMBERS));
    store.vanessaEntries.set(structuredClone(SEED_ENTRIES));
    store.vanessaRules.set(structuredClone(SEED_RULES));
    store.vanessaTodayOutings.set(structuredClone(TODAY_OUTINGS));
    store.vanessaWeekForecast.set(structuredClone(WEEK_FORECAST));
    store.vanessaBrowseOutings.set(structuredClone(TODAY_OUTINGS));
    store.vanessaSavedOutingIds.set([]);
  });

  afterEach(() => httpMock.verify());

  // L2-021 AC3, L2-044 AC1
  it('renders DueQ hero balance ($528.00), breakdown, paginated ledger, and Family outings without Active priorities', () => {
    const fixture = TestBed.createComponent(FamilyMemberPage);
    fixture.componentRef.setInput('memberId', 'vanessa-brown');
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Vanessa Brown');
    expect(text).toContain('Wife');
    expect(text).toContain('$528.00');
    expect(text).toContain('+$428.00 50/50 bills · +$200.00 lent · −$100.00 paid');
    expect(text).toContain('Lent to Vanessa — Holiday shopping');
    expect(text).toContain('1–5 of 7');
    expect(text).toContain('Family outings');
    expect(text).toContain('Winter Rink & Family Maker Trail');
    expect(text).not.toContain('Active priorities');
    expect(text).not.toContain('Next milestone');
    expect(text).not.toContain('Chat with Clara');
  });

  // L2-044 AC2, L2-020 AC3
  it('adds a 50/50 bill via drawer and updates both Vanessa balance and Wife and Kids member card', async () => {
    const fixture = TestBed.createComponent(FamilyMemberPage);
    fixture.componentRef.setInput('memberId', 'vanessa-brown');
    fixture.detectChanges();

    const openBillBtn = fixture.nativeElement.querySelector('[data-testid="dueq-open-bill"]') as HTMLButtonElement;
    expect(openBillBtn).not.toBeNull();
    openBillBtn.click();
    fixture.detectChanges();

    const form = fixture.nativeElement.querySelector('[data-testid="dueq-bill-form"]') as HTMLFormElement;
    expect(form).not.toBeNull();
    form.dispatchEvent(new Event('submit'));

    const req = httpMock.expectOne('/api/vanessa/ledger/bills');
    expect(req.request.method).toBe('POST');
    req.flush({
      id: 'tx-new',
      kind: 'bill',
      seq: 11,
      monthGroup: 'December 2026',
      dateLabel: 'Dec 28',
      title: 'Gymnastics — TGI',
      fullAmount: 84,
      partnerShare: 42,
      cycle: 'bi-weekly',
      kids: ['makayla'],
      settled: false,
    });
    await flushMicrotasks();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[data-testid="dueq-balance"]')?.textContent?.trim()).toBe('$570.00');

    const parentFixture = TestBed.createComponent(LifeAreaPage);
    parentFixture.componentRef.setInput('areaId', 'wife-and-kids');
    parentFixture.detectChanges();

    expect(parentFixture.nativeElement.querySelector('[data-testid="vanessa-balance"]')?.textContent?.trim()).toBe('$570.00');
  });

  // L2-044 AC3
  it('switches to Auto-debits tab, expands Swimming, and logs a $0 free promo cycle', async () => {
    const fixture = TestBed.createComponent(FamilyMemberPage);
    fixture.componentRef.setInput('memberId', 'vanessa-brown');
    fixture.detectChanges();

    const autoTab = fixture.nativeElement.querySelector('[data-testid="dueq-filter-recurring"]') as HTMLButtonElement;
    autoTab.click();
    fixture.detectChanges();

    const swimRow = fixture.nativeElement.querySelector('[data-testid="dueq-rule-rule-swim"]') as HTMLButtonElement;
    swimRow.click();
    fixture.detectChanges();

    const logBtn = fixture.nativeElement.querySelector('[data-testid="dueq-log-rule-swim"]') as HTMLButtonElement;
    expect(logBtn.textContent?.trim()).toBe('Log $0 promo');
    logBtn.click();

    const req = httpMock.expectOne('/api/vanessa/rules/rule-swim/log-debit');
    expect(req.request.method).toBe('POST');
    req.flush({
      id: 'tx-free',
      kind: 'bill',
      seq: 11,
      monthGroup: 'December 2026',
      dateLabel: 'Today',
      title: 'Swimming — AquaTots Swim School',
      fullAmount: 0,
      partnerShare: 0,
      cycle: 'monthly',
      kids: ['olivia', 'makayla'],
      promoNote: '3 mo + 1 free · Free promo month ($0)',
      settled: true,
    });
    await flushMicrotasks();
    expect(store.vanessaEntries().length).toBe(8);
  });

  // L2-045 AC1-AC3
  it('switches Family outings tabs (7 days, Search + Free only) and persists Save toggle', async () => {
    const fixture = TestBed.createComponent(FamilyMemberPage);
    fixture.componentRef.setInput('memberId', 'vanessa-brown');
    fixture.detectChanges();

    // 7 days tab shows quiet lesson night
    (fixture.nativeElement.querySelector('[data-testid="oggio-tab-ahead"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Evening at home after Swimming');
    expect(fixture.nativeElement.textContent).toContain('Swimming 16:30');

    // Search tab + Free only filters out paid $12 Harbourfront outing
    (fixture.nativeElement.querySelector('[data-testid="oggio-tab-browse"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    (fixture.nativeElement.querySelector('[data-testid="oggio-free-only"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Winter Rink & Family Maker Trail');
    expect(fixture.nativeElement.textContent).not.toContain('Family Clay & Winter Lantern Studio');

    // Expand and Save
    (fixture.nativeElement.querySelector('[data-testid="oggio-row-og-brickworks"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    (fixture.nativeElement.querySelector('[data-testid="oggio-save-og-brickworks"]') as HTMLButtonElement).click();

    const req = httpMock.expectOne('/api/vanessa/outings/og-brickworks/saved');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ saved: true });
    req.flush({ savedOutingIds: ['og-brickworks'] });
    await flushMicrotasks();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[data-testid="oggio-save-og-brickworks"]')?.textContent?.trim()).toContain('Saved');
  });
});
