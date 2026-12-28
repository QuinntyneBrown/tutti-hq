// Traces to: L2-019, L2-032, L2-048
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { WorkspaceStore } from '../../../core/workspace-store';
import { HealthWorkspaceComponent } from './health-workspace.component';

describe('HealthWorkspaceComponent (Slice 037)', () => {
  let http: HttpTestingController;
  let store: WorkspaceStore;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HealthWorkspaceComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    store = TestBed.inject(WorkspaceStore);
    store.lifeAreaEntries.set([
      { id: 'hl-1', areaId: 'health', category: 'cycling', title: '60m Zone 2', subtitle: 'Yesterday', primaryMetric: '218W', secondaryMetric: '136 bpm', numericValue: 1, secondaryNumericValue: 0, status: 'Completed', checked: true, detail: '', dateLabel: '' },
      { id: 'hl-2', areaId: 'health', category: 'strength', title: 'Upper Body', subtitle: 'Dec 26', primaryMetric: '50 min', secondaryMetric: '16 sets', numericValue: 1, secondaryNumericValue: 0, status: 'Completed', checked: true, detail: '', dateLabel: '' },
      { id: 'hl-3', areaId: 'health', category: 'cycling', title: 'Tempo Intervals', subtitle: 'Dec 24', primaryMetric: '246W', secondaryMetric: '154 bpm', numericValue: 1, secondaryNumericValue: 0, status: 'Completed', checked: true, detail: '', dateLabel: '' },
      { id: 'hl-4', areaId: 'health', category: 'strength', title: 'Lower Body', subtitle: 'Dec 22', primaryMetric: '48 min', secondaryMetric: '14 sets', numericValue: 1, secondaryNumericValue: 0, status: 'Completed', checked: true, detail: '', dateLabel: '' },
      { id: 'hl-5', areaId: 'health', category: 'checkups', title: 'Bloodwork', subtitle: 'Jan 5', primaryMetric: 'Scheduled', secondaryMetric: 'Fasting', numericValue: 0, secondaryNumericValue: 0, status: 'Scheduled', checked: false, detail: '', dateLabel: '' },
      { id: 'hl-6', areaId: 'health', category: 'cycling', title: 'Planned Ride #5', subtitle: 'Tomorrow', primaryMetric: 'Planned', secondaryMetric: '215W', numericValue: 0, secondaryNumericValue: 0, status: 'Planned', checked: false, detail: '', dateLabel: '' },
    ]);
  });

  afterEach(() => http.verify());

  it('renders 4 / 5 sessions, filters categories, and increments count on log workout', async () => {
    const fixture = TestBed.createComponent(HealthWorkspaceComponent);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    expect(el.textContent).toContain('4 / 5 sessions');
    expect(el.textContent).toContain('1–5 of 6');
    expect(el.textContent).not.toContain('Chat with Nora');

    const cycBtn = Array.from(el.querySelectorAll<HTMLButtonElement>('.hq-dueq-filter')).find((b) => b.textContent?.trim() === 'Cycling')!;
    cycBtn.click();
    fixture.detectChanges();
    expect(el.querySelectorAll('[data-testid="health-row"]').length).toBe(3);

    el.querySelector<HTMLButtonElement>('[data-testid="log-workout-btn"]')?.click();
    fixture.detectChanges();
    const titleIn = el.querySelector<HTMLInputElement>('#hl-title')!;
    titleIn.value = '45m Recovery Spin';
    titleIn.dispatchEvent(new Event('input'));
    el.querySelector<HTMLFormElement>('[data-testid="log-workout-form"]')!.dispatchEvent(new Event('submit'));

    const req = http.expectOne('/api/life-areas/health/entries');
    expect(req.request.method).toBe('POST');
    req.flush({ id: 'hl-7', areaId: 'health', category: 'cycling', title: '45m Recovery Spin', subtitle: 'Today · Cycling', primaryMetric: '45 min', secondaryMetric: 'Completed', numericValue: 1, secondaryNumericValue: 0, status: 'Completed', checked: true, detail: '', dateLabel: '' });
    await new Promise((r) => setTimeout(r, 0));
    fixture.detectChanges();
    expect(el.textContent).toContain('5 / 5 sessions');
  });
});
