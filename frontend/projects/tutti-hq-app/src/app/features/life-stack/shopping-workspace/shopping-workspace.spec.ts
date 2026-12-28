// Traces to: L2-007, L2-019, L2-032, L2-048, L2-049
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { TuttiToastService } from '@tutti/ui';
import { WorkspaceStore } from '../../../core/workspace-store';
import { ShoppingWorkspaceComponent } from './shopping-workspace.component';

describe('ShoppingWorkspaceComponent (Slice 039)', () => {
  let http: HttpTestingController;
  let store: WorkspaceStore;
  let toast: TuttiToastService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShoppingWorkspaceComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    store = TestBed.inject(WorkspaceStore);
    toast = TestBed.inject(TuttiToastService);
    store.lifeAreaEntries.set([
      { id: 'sh-1', areaId: 'shopping', category: 'Costco', title: 'Salmon', subtitle: 'Costco', primaryMetric: '$38.00', secondaryMetric: 'Need', numericValue: 38, secondaryNumericValue: 0, status: 'Need', checked: false, detail: '', dateLabel: '' },
      { id: 'sh-2', areaId: 'shopping', category: 'Costco', title: 'Skyr', subtitle: 'Costco', primaryMetric: '$34.00', secondaryMetric: 'Need', numericValue: 34, secondaryNumericValue: 0, status: 'Need', checked: false, detail: '', dateLabel: '' },
      { id: 'sh-3', areaId: 'shopping', category: 'Costco', title: 'Ground Turkey', subtitle: 'Costco', primaryMetric: '$36.00', secondaryMetric: 'Need', numericValue: 36, secondaryNumericValue: 0, status: 'Need', checked: false, detail: '', dateLabel: '' },
      { id: 'sh-4', areaId: 'shopping', category: 'Costco', title: 'Lunchbox Fruit', subtitle: 'Costco', primaryMetric: '$28.00', secondaryMetric: 'Need', numericValue: 28, secondaryNumericValue: 0, status: 'Need', checked: false, detail: '', dateLabel: '' },
      { id: 'sh-5', areaId: 'shopping', category: 'Market', title: 'Bok Choy', subtitle: 'Market', primaryMetric: '$14.00', secondaryMetric: 'Need', numericValue: 14, secondaryNumericValue: 0, status: 'Need', checked: false, detail: '', dateLabel: '' },
      { id: 'sh-6', areaId: 'shopping', category: 'Market', title: 'Sourdough', subtitle: 'Market', primaryMetric: '$18.00', secondaryMetric: 'Need', numericValue: 18, secondaryNumericValue: 0, status: 'Need', checked: false, detail: '', dateLabel: '' },
      { id: 'sh-7', areaId: 'shopping', category: 'B&H Photo', title: 'SD Cards', subtitle: 'B&H Photo', primaryMetric: '$78.00', secondaryMetric: 'Need', numericValue: 78, secondaryNumericValue: 0, status: 'Need', checked: false, detail: '', dateLabel: '' },
      { id: 'sh-8', areaId: 'shopping', category: 'Costco', title: 'Espresso', subtitle: 'Costco', primaryMetric: '$22.00', secondaryMetric: 'Bought', numericValue: 22, secondaryNumericValue: 0, status: 'Bought', checked: true, detail: '', dateLabel: '' },
      { id: 'sh-9', areaId: 'shopping', category: 'Market', title: 'Apples', subtitle: 'Market', primaryMetric: '$11.00', secondaryMetric: 'Bought', numericValue: 11, secondaryNumericValue: 0, status: 'Bought', checked: true, detail: '', dateLabel: '' },
    ]);
  });

  afterEach(() => http.verify());

  it('renders 7 items, zero nested buttons, toggles bought, and supports Clear bought with Undo', async () => {
    const fixture = TestBed.createComponent(ShoppingWorkspaceComponent);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    expect(el.textContent).toContain('7 items');
    expect(el.textContent).toContain('Costco (4) · Market (2) · B&H Photo (1) · $246.00 est.');
    expect(el.textContent).toContain('1–5 of 7');
    expect(el.textContent).toContain('Clear bought (2)');
    expect(el.querySelectorAll('button button').length).toBe(0);

    // Check first item bought
    el.querySelector<HTMLButtonElement>('[data-testid="shop-check"]')?.click();
    const patchReq = http.expectOne('/api/life-areas/shopping/entries/sh-1');
    expect(patchReq.request.method).toBe('PATCH');
    patchReq.flush({ ...store.lifeAreaEntries()[0], checked: true, status: 'Bought', secondaryMetric: 'Bought' });
    await new Promise((r) => setTimeout(r, 0));
    fixture.detectChanges();
    expect(el.textContent).toContain('6 items');
    expect(el.textContent).toContain('Clear bought (3)');

    // Clear bought -> Undo toast appears
    el.querySelector<HTMLButtonElement>('[data-testid="clear-bought-btn"]')?.click();
    const clearReq = http.expectOne('/api/life-areas/shopping/clear-bought');
    expect(clearReq.request.method).toBe('POST');
    clearReq.flush({ batchId: 'b-1', clearedIds: ['sh-1', 'sh-8', 'sh-9'] });
    await new Promise((r) => setTimeout(r, 0));
    fixture.detectChanges();
    expect(toast.toasts().some((t) => t.action?.label === 'Undo')).toBe(true);
    expect(el.querySelector('[data-testid="clear-bought-btn"]')).toBeNull();
  });

  it('shows no-results state with Show Need recovery button', () => {
    store.lifeAreaEntries.set([]);
    const fixture = TestBed.createComponent(ShoppingWorkspaceComponent);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    const bhBtn = Array.from(el.querySelectorAll<HTMLButtonElement>('.hq-dueq-filter')).find((b) => b.textContent?.trim() === 'B&H Photo')!;
    bhBtn.click();
    fixture.detectChanges();
    expect(el.textContent).toContain('No items for this store');
    expect(el.textContent).toContain('Show Need');

    const showNeedBtn = Array.from(el.querySelectorAll<HTMLButtonElement>('button')).find((b) => b.textContent?.trim() === 'Show Need')!;
    showNeedBtn.click();
    fixture.detectChanges();
    const needBtn = Array.from(el.querySelectorAll<HTMLButtonElement>('.hq-dueq-filter')).find((b) => b.textContent?.trim() === 'Need')!;
    expect(needBtn.getAttribute('aria-pressed')).toBe('true');
  });
});
