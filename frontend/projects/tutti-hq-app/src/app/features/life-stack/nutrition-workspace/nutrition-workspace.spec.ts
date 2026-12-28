// Traces to: L2-019, L2-032, L2-048
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { WorkspaceStore } from '../../../core/workspace-store';
import { NutritionWorkspaceComponent } from './nutrition-workspace.component';

describe('NutritionWorkspaceComponent (Slice 038)', () => {
  let http: HttpTestingController;
  let store: WorkspaceStore;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NutritionWorkspaceComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    store = TestBed.inject(WorkspaceStore);
    store.nutritionState.set({ waterLiters: 2.5, waterGoalLiters: 3.0, proteinGoalGrams: 185, calorieGoal: 2450 });
    store.lifeAreaEntries.set([
      { id: 'nu-1', areaId: 'nutrition', category: 'today', title: '3 Eggs & Toast', subtitle: '07:30 · Breakfast · Today', primaryMetric: '44g P', secondaryMetric: '540 kcal', numericValue: 44, secondaryNumericValue: 540, status: 'Logged', checked: true, detail: '', dateLabel: '' },
      { id: 'nu-2', areaId: 'nutrition', category: 'today', title: 'Chicken Shawarma Bowl', subtitle: '12:30 · Lunch · Today', primaryMetric: '62g P', secondaryMetric: '780 kcal', numericValue: 62, secondaryNumericValue: 780, status: 'Logged', checked: true, detail: '', dateLabel: '' },
      { id: 'nu-3', areaId: 'nutrition', category: 'today', title: 'Whey Isolate Shake', subtitle: '15:45 · Post-lift · Today', primaryMetric: '32g P', secondaryMetric: '260 kcal', numericValue: 32, secondaryNumericValue: 260, status: 'Logged', checked: true, detail: '', dateLabel: '' },
      { id: 'nu-4', areaId: 'nutrition', category: 'today', title: 'Skyr Cup', subtitle: '20:15 · Evening · Today', primaryMetric: '27g P', secondaryMetric: '310 kcal', numericValue: 27, secondaryNumericValue: 310, status: 'Logged', checked: true, detail: '', dateLabel: '' },
      { id: 'nu-5', areaId: 'nutrition', category: 'dinners', title: 'Miso Salmon', subtitle: 'Tue · Weeknight dinners', primaryMetric: '48g P', secondaryMetric: '640 kcal', numericValue: 48, secondaryNumericValue: 640, status: 'Planned', checked: false, detail: '', dateLabel: '' },
      { id: 'nu-6', areaId: 'nutrition', category: 'dinners', title: 'Turkey Bolognese', subtitle: 'Wed · Weeknight dinners', primaryMetric: '46g P', secondaryMetric: '620 kcal', numericValue: 46, secondaryNumericValue: 620, status: 'Planned', checked: false, detail: '', dateLabel: '' },
      { id: 'nu-7', areaId: 'nutrition', category: 'dinners', title: 'Lemon Herb Chicken', subtitle: 'Thu · Weeknight dinners', primaryMetric: '52g P', secondaryMetric: '590 kcal', numericValue: 52, secondaryNumericValue: 590, status: 'Planned', checked: false, detail: '', dateLabel: '' },
      { id: 'nu-8', areaId: 'nutrition', category: 'dinners', title: 'Crispy Tofu Stir-Fry', subtitle: 'Fri · Weeknight dinners', primaryMetric: '38g P', secondaryMetric: '510 kcal', numericValue: 38, secondaryNumericValue: 510, status: 'Planned', checked: false, detail: '', dateLabel: '' },
    ]);
  });

  afterEach(() => http.verify());

  it('renders macros, increments water +0.5L, filters dinners, and logs a meal', async () => {
    const fixture = TestBed.createComponent(NutritionWorkspaceComponent);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    expect(el.textContent).toContain('165 / 185g protein');
    expect(el.textContent).toContain('1,890 / 2,450 kcal');
    expect(el.textContent).toContain('2.5 / 3.0L water');
    expect(el.textContent).toContain('1–5 of 8');
    expect(el.textContent).not.toContain('Chat with');

    el.querySelector<HTMLButtonElement>('[data-testid="water-plus-btn"]')?.click();
    const waterReq = http.expectOne('/api/life-areas/nutrition/water');
    expect(waterReq.request.method).toBe('POST');
    expect(waterReq.request.body.deltaLiters).toBe(0.5);
    waterReq.flush({ waterLiters: 3.0, waterGoalLiters: 3.0, proteinGoalGrams: 185, calorieGoal: 2450 });
    await new Promise((r) => setTimeout(r, 0));
    fixture.detectChanges();
    expect(el.textContent).toContain('3.0 / 3.0L water');

    const dinnersBtn = Array.from(el.querySelectorAll<HTMLButtonElement>('.hq-dueq-filter')).find((b) => b.textContent?.trim() === 'Weeknight dinners')!;
    dinnersBtn.click();
    fixture.detectChanges();
    expect(el.querySelectorAll('[data-testid="nutrition-row"]').length).toBe(4);

    el.querySelector<HTMLButtonElement>('[data-testid="log-meal-btn"]')?.click();
    fixture.detectChanges();
    const titleIn = el.querySelector<HTMLInputElement>('#nu-title')!;
    titleIn.value = 'Greek Yogurt Cup';
    titleIn.dispatchEvent(new Event('input'));
    const protIn = el.querySelector<HTMLInputElement>('#nu-protein')!;
    protIn.value = '20';
    protIn.dispatchEvent(new Event('input'));
    const calIn = el.querySelector<HTMLInputElement>('#nu-calories')!;
    calIn.value = '160';
    calIn.dispatchEvent(new Event('input'));
    el.querySelector<HTMLFormElement>('[data-testid="log-meal-form"]')!.dispatchEvent(new Event('submit'));

    const mealReq = http.expectOne('/api/life-areas/nutrition/entries');
    expect(mealReq.request.method).toBe('POST');
    mealReq.flush({ id: 'nu-9', areaId: 'nutrition', category: 'today', title: 'Greek Yogurt Cup', subtitle: 'Today · Logged', primaryMetric: '20g P', secondaryMetric: '160 kcal', numericValue: 20, secondaryNumericValue: 160, status: 'Logged', checked: true, detail: '', dateLabel: '' });
    await new Promise((r) => setTimeout(r, 0));
    fixture.detectChanges();
    expect(el.textContent).toContain('185 / 185g protein');
    expect(el.textContent).toContain('2,050 / 2,450 kcal');
  });
});
