// Traces to: L2-019, L2-032, L2-048, L2-049
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { TuttiToastService } from '@tutti/ui';
import { WorkspaceStore } from '../../../core/workspace-store';
import { PhotographyWorkspaceComponent } from './photography-workspace.component';

describe('PhotographyWorkspaceComponent (Slice 035)', () => {
  let http: HttpTestingController;
  let store: WorkspaceStore;
  let toast: TuttiToastService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PhotographyWorkspaceComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    store = TestBed.inject(WorkspaceStore);
    toast = TestBed.inject(TuttiToastService);
    store.lifeAreaEntries.set([
      { id: 'ph-1', areaId: 'photography', category: 'editing', title: 'Chen Family — Golden Hour', subtitle: 'Due Wed', primaryMetric: '$950.00', secondaryMetric: 'Editing · $475 due', numericValue: 950, secondaryNumericValue: 475, status: 'Editing', checked: false, detail: 'Export 65 selects', dateLabel: '' },
      { id: 'ph-2', areaId: 'photography', category: 'booked', title: 'Morales Family Portraits', subtitle: 'Sat 15:30', primaryMetric: '$1,200.00', secondaryMetric: 'Booked · $600 due', numericValue: 1200, secondaryNumericValue: 600, status: 'Booked', checked: false, detail: '', dateLabel: '' },
      { id: 'ph-3', areaId: 'photography', category: 'booked', title: 'Park Newborn Lifestyle', subtitle: 'Jan 11', primaryMetric: '$850.00', secondaryMetric: 'Booked · $500 due', numericValue: 850, secondaryNumericValue: 500, status: 'Booked', checked: false, detail: '', dateLabel: '' },
      { id: 'ph-4', areaId: 'photography', category: 'delivered', title: 'Patel Engagement', subtitle: 'Dec 18', primaryMetric: '$850.00', secondaryMetric: 'Delivered · Paid', numericValue: 850, secondaryNumericValue: 0, status: 'Delivered', checked: true, detail: '', dateLabel: '' },
    ]);
  });

  afterEach(() => http.verify());

  it('renders StatHero pipeline total, filters shoots, books shoot, and deletes with Undo toast', async () => {
    const fixture = TestBed.createComponent(PhotographyWorkspaceComponent);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    expect(el.textContent).toContain('$3,850.00');
    expect(el.textContent).toContain('$1,575.00 balance due');
    expect(el.textContent).not.toContain('Chat with Luma');
    expect(el.querySelectorAll('[data-testid="photography-row"]').length).toBe(4);

    // Filter to Booked
    const bookedBtn = Array.from(el.querySelectorAll<HTMLButtonElement>('.hq-dueq-filter')).find((b) => b.textContent?.trim() === 'Booked')!;
    bookedBtn.click();
    fixture.detectChanges();
    expect(el.querySelectorAll('[data-testid="photography-row"]').length).toBe(2);

    // Book shoot validation + create
    el.querySelector<HTMLButtonElement>('[data-testid="book-shoot-btn"]')?.click();
    fixture.detectChanges();
    const form = el.querySelector<HTMLFormElement>('[data-testid="book-shoot-form"]')!;
    form.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
    expect(el.querySelector('.field__error')?.textContent).toContain('Enter a client');

    const titleIn = el.querySelector<HTMLInputElement>('#ph-title')!;
    titleIn.value = 'Lee Family';
    titleIn.dispatchEvent(new Event('input'));
    form.dispatchEvent(new Event('submit'));

    const req = http.expectOne('/api/life-areas/photography/entries');
    expect(req.request.method).toBe('POST');
    req.flush({ id: 'ph-5', areaId: 'photography', category: 'booked', title: 'Lee Family', subtitle: 'Date TBD', primaryMetric: '$950.00', secondaryMetric: 'Booked · $475 due', numericValue: 950, secondaryNumericValue: 475, status: 'Booked', checked: false, detail: '', dateLabel: '' });
    await new Promise((r) => setTimeout(r, 0));
    fixture.detectChanges();
    expect(el.textContent).toContain('$4,800.00');

    // Delete with Undo
    el.querySelector<HTMLButtonElement>('[data-testid="photography-row"] .hq-dueq-row')?.click();
    fixture.detectChanges();
    const delBtn = Array.from(el.querySelectorAll<HTMLButtonElement>('.hq-dueq-detail button')).find((b) => b.textContent?.trim() === 'Delete')!;
    delBtn.click();
    fixture.detectChanges();
    el.querySelector<HTMLButtonElement>('.dialog .btn--danger')?.click();
    const delReq = http.expectOne((r) => r.method === 'DELETE' && r.url.startsWith('/api/life-areas/photography/entries/'));
    delReq.flush(null);
    await new Promise((r) => setTimeout(r, 0));
    expect(toast.toasts().some((t) => t.action?.label === 'Undo')).toBe(true);
  });
});
