// Traces to: L2-019, L2-032, L2-048
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { WorkspaceStore } from '../../../core/workspace-store';
import { ConsultingWorkspaceComponent } from './consulting-workspace.component';

describe('ConsultingWorkspaceComponent (Slice 036)', () => {
  let http: HttpTestingController;
  let store: WorkspaceStore;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConsultingWorkspaceComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    store = TestBed.inject(WorkspaceStore);
    store.lifeAreaEntries.set([
      { id: 'sc-1', areaId: 'software-consulting', category: 'prs', title: 'PR #418', subtitle: '42/42 checks', primaryMetric: '+148 / −32', secondaryMetric: 'Ready', numericValue: 0, secondaryNumericValue: 0, status: 'Ready', checked: false, detail: '', dateLabel: '' },
      { id: 'sc-2', areaId: 'software-consulting', category: 'hours', title: 'Event-bus cutover', subtitle: 'Dec 22–28', primaryMetric: '32.5h', secondaryMetric: '$6,500.00', numericValue: 32.5, secondaryNumericValue: 6500, status: 'Unbilled', checked: false, detail: '', dateLabel: '' },
      { id: 'sc-3', areaId: 'software-consulting', category: 'prs', title: 'Q1 SOW', subtitle: 'Due Thu', primaryMetric: '36h / wk', secondaryMetric: 'Pending', numericValue: 0, secondaryNumericValue: 0, status: 'Pending', checked: false, detail: '', dateLabel: '' },
      { id: 'sc-4', areaId: 'software-consulting', category: 'invoices', title: 'Invoice #1042', subtitle: 'Paid Dec 20', primaryMetric: '$18,400.00', secondaryMetric: 'Paid', numericValue: 0, secondaryNumericValue: 0, status: 'Paid', checked: true, detail: '', dateLabel: '' },
      { id: 'sc-5', areaId: 'software-consulting', category: 'invoices', title: 'Invoice #1039', subtitle: 'Paid Nov 24', primaryMetric: '$27,600.00', secondaryMetric: 'Paid', numericValue: 0, secondaryNumericValue: 0, status: 'Paid', checked: true, detail: '', dateLabel: '' },
      { id: 'sc-6', areaId: 'software-consulting', category: 'prs', title: 'Runbook', subtitle: 'Merged', primaryMetric: 'Done', secondaryMetric: 'Merged', numericValue: 0, secondaryNumericValue: 0, status: 'Merged', checked: true, detail: '', dateLabel: '' },
    ]);
  });

  afterEach(() => http.verify());

  it('renders 32.5 / 36.0 hrs, paginates 1–5 of 6, filters, and logs hours live', async () => {
    const fixture = TestBed.createComponent(ConsultingWorkspaceComponent);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    expect(el.textContent).toContain('32.5 / 36.0 hrs');
    expect(el.textContent).toContain('$6,500.00 unbilled');
    expect(el.textContent).toContain('1–5 of 6');
    expect(el.textContent).not.toContain('Chat with Atlas');

    const prsBtn = Array.from(el.querySelectorAll<HTMLButtonElement>('.hq-dueq-filter')).find((b) => b.textContent?.trim() === 'PRs')!;
    prsBtn.click();
    fixture.detectChanges();
    expect(el.querySelectorAll('[data-testid="consulting-row"]').length).toBe(3);

    el.querySelector<HTMLButtonElement>('[data-testid="log-hours-btn"]')?.click();
    fixture.detectChanges();
    const titleIn = el.querySelector<HTMLInputElement>('#sc-title')!;
    titleIn.value = 'Spike retry cap';
    titleIn.dispatchEvent(new Event('input'));
    el.querySelector<HTMLFormElement>('[data-testid="log-hours-form"]')!.dispatchEvent(new Event('submit'));

    const req = http.expectOne('/api/life-areas/software-consulting/entries');
    expect(req.request.method).toBe('POST');
    req.flush({ id: 'sc-7', areaId: 'software-consulting', category: 'hours', title: 'Spike retry cap', subtitle: 'Today', primaryMetric: '2h', secondaryMetric: '$400.00', numericValue: 2, secondaryNumericValue: 400, status: 'Unbilled', checked: false, detail: '', dateLabel: '' });
    await new Promise((r) => setTimeout(r, 0));
    fixture.detectChanges();
    expect(el.textContent).toContain('34.5 / 36.0 hrs');
    expect(el.textContent).toContain('$6,900.00 unbilled');
  });
});
