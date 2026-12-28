// Traces to: L2-019, L2-032, L2-048
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { WorkspaceStore } from '../../../core/workspace-store';
import { FinanceWorkspaceComponent } from './finance-workspace.component';

describe('FinanceWorkspaceComponent (Slice 040)', () => {
  let http: HttpTestingController;
  let store: WorkspaceStore;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FinanceWorkspaceComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    store = TestBed.inject(WorkspaceStore);
    store.lifeAreaEntries.set([
      { id: 'fi-1', areaId: 'finance-and-saving', category: 'tax', title: 'Q4 HST Sweep', subtitle: 'Due Dec 31', primaryMetric: '$4,620.00', secondaryMetric: 'Pending', numericValue: 4620, secondaryNumericValue: 0, status: 'Pending', checked: false, detail: '', dateLabel: '' },
      { id: 'fi-2', areaId: 'finance-and-saving', category: 'savings', title: 'TFSA VEQT', subtitle: 'Dec 15', primaryMetric: '$5,500.00', secondaryMetric: 'Settled', numericValue: 5500, secondaryNumericValue: 0, status: 'Settled', checked: true, detail: '', dateLabel: '' },
      { id: 'fi-3', areaId: 'finance-and-saving', category: 'savings', title: 'Family RESP', subtitle: 'Dec 10', primaryMetric: '$500.00', secondaryMetric: 'Settled', numericValue: 500, secondaryNumericValue: 0, status: 'Settled', checked: true, detail: '', dateLabel: '' },
      { id: 'fi-4', areaId: 'finance-and-saving', category: 'savings', title: 'Cash Buffer Sweep', subtitle: 'Nov 28', primaryMetric: '$8,200.00', secondaryMetric: 'Settled', numericValue: 8200, secondaryNumericValue: 0, status: 'Settled', checked: true, detail: '', dateLabel: '' },
      { id: 'fi-5', areaId: 'finance-and-saving', category: 'tax', title: 'Nov HST Holdback', subtitle: 'Nov 30', primaryMetric: '$3,180.00', secondaryMetric: 'Settled', numericValue: 3180, secondaryNumericValue: 0, status: 'Settled', checked: true, detail: '', dateLabel: '' },
      { id: 'fi-6', areaId: 'finance-and-saving', category: 'subscriptions', title: 'Adobe & Pixieset', subtitle: 'Monthly', primaryMetric: '$98.00', secondaryMetric: 'Active', numericValue: 98, secondaryNumericValue: 0, status: 'Active', checked: true, detail: '', dateLabel: '' },
      { id: 'fi-7', areaId: 'finance-and-saving', category: 'subscriptions', title: 'GitHub & Hosting', subtitle: 'Monthly', primaryMetric: '$142.00', secondaryMetric: 'Active', numericValue: 142, secondaryNumericValue: 0, status: 'Active', checked: true, detail: '', dateLabel: '' },
      { id: 'fi-8', areaId: 'finance-and-saving', category: 'subscriptions', title: 'Household Media', subtitle: 'Monthly', primaryMetric: '$78.00', secondaryMetric: 'Active', numericValue: 78, secondaryNumericValue: 0, status: 'Active', checked: true, detail: '', dateLabel: '' },
    ]);
  });

  afterEach(() => http.verify());

  it('renders 34.2%, breakdown, filters categories, and marks tax reserve settled', async () => {
    const fixture = TestBed.createComponent(FinanceWorkspaceComponent);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    expect(el.textContent).toContain('34.2%');
    expect(el.textContent).toContain('$14,200.00 saved Q4');
    expect(el.textContent).toContain('$4,620.00 tax due Dec 31');
    expect(el.textContent).toContain('$318/mo subs');
    expect(el.textContent).toContain('1–5 of 8');

    const taxBtn = Array.from(el.querySelectorAll<HTMLButtonElement>('.hq-dueq-filter')).find((b) => b.textContent?.trim() === 'Tax reserves')!;
    taxBtn.click();
    fixture.detectChanges();
    expect(el.querySelectorAll('[data-testid="finance-row"]').length).toBe(2);

    // Expand first tax row and mark settled
    el.querySelector<HTMLButtonElement>('.hq-dueq-row')?.click();
    fixture.detectChanges();
    el.querySelector<HTMLButtonElement>('[data-testid="finance-settle-btn"]')?.click();
    const patchReq = http.expectOne('/api/life-areas/finance-and-saving/entries/fi-1');
    expect(patchReq.request.method).toBe('PATCH');
    patchReq.flush({ ...store.lifeAreaEntries()[0], checked: true, status: 'Settled', secondaryMetric: 'Settled' });
    await new Promise((r) => setTimeout(r, 0));
    fixture.detectChanges();
    expect(el.textContent).toContain('Tax reserve settled');
  });

  it('records a new savings transfer', async () => {
    const fixture = TestBed.createComponent(FinanceWorkspaceComponent);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    el.querySelector<HTMLButtonElement>('[data-testid="record-transfer-btn"]')?.click();
    fixture.detectChanges();
    const titleIn = el.querySelector<HTMLInputElement>('#fi-title')!;
    titleIn.value = 'RRSP Top-up';
    titleIn.dispatchEvent(new Event('input'));
    const amtIn = el.querySelector<HTMLInputElement>('#fi-amount')!;
    amtIn.value = '800';
    amtIn.dispatchEvent(new Event('input'));
    el.querySelector<HTMLFormElement>('[data-testid="record-transfer-form"]')!.dispatchEvent(new Event('submit'));

    const postReq = http.expectOne('/api/life-areas/finance-and-saving/entries');
    expect(postReq.request.method).toBe('POST');
    postReq.flush({ id: 'fi-9', areaId: 'finance-and-saving', category: 'savings', title: 'RRSP Top-up', subtitle: 'Savings transfer', primaryMetric: '$800.00', secondaryMetric: 'Settled', numericValue: 800, secondaryNumericValue: 0, status: 'Settled', checked: true, detail: '', dateLabel: '' });
    await new Promise((r) => setTimeout(r, 0));
    fixture.detectChanges();
    expect(el.textContent).toContain('$15,000.00 saved Q4');
  });
});
