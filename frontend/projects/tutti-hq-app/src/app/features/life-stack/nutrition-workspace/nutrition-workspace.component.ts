import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import {
  TuttiDisclosureFilterOption,
  TuttiDisclosureListComponent,
  TuttiIconComponent,
  TuttiStatHeroComponent,
} from '@tutti/ui';
import { WorkspaceStore } from '../../../core/workspace-store';

const FILTERS: TuttiDisclosureFilterOption[] = [
  { id: 'all', label: 'All' },
  { id: 'today', label: 'Today' },
  { id: 'dinners', label: 'Weeknight dinners' },
];

/** Bespoke Nutrition macros, hydration, and weeknight dinners workspace (L2-019, L2-032, L2-048). */
@Component({
  selector: 'hq-nutrition-workspace',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TuttiDisclosureListComponent, TuttiIconComponent, TuttiStatHeroComponent],
  template: `
    <tutti-stat-hero [value]="heroValue()" [breakdown]="heroBreakdown()" ariaLabel="Nutrition summary">
      <button
        heroActions
        class="hq-dueq-btn"
        type="button"
        (click)="store.adjustWater(0.5)"
        data-testid="water-plus-btn"
      >
        <tutti-icon name="droplet" size="sm" /><span>+0.5L</span>
      </button>
      <button
        heroActions
        class="hq-dueq-btn hq-dueq-btn--signal"
        type="button"
        [attr.aria-expanded]="adding()"
        (click)="adding.set(!adding())"
        data-testid="log-meal-btn"
      >
        + Log meal
      </button>
      @if (adding()) {
        <form heroDrawer class="hq-domain-drawer stack stack--sm" novalidate (submit)="submit($event)" data-testid="log-meal-form">
          <div class="form-grid form-grid--2">
            <div class="field">
              <label class="field__label" for="nu-title">Meal</label>
              <input class="input" id="nu-title" type="text" placeholder="Grilled Salmon Bowl" [value]="title()" (input)="title.set($any($event.target).value); error.set('')" />
            </div>
            <div class="field">
              <label class="field__label" for="nu-cat">Group</label>
              <select class="select" id="nu-cat" [value]="category()" (change)="category.set($any($event.target).value)">
                <option value="today">Today</option>
                <option value="dinners">Weeknight dinners</option>
              </select>
            </div>
          </div>
          <div class="form-grid form-grid--2">
            <div class="field">
              <label class="field__label" for="nu-protein">Protein (g)</label>
              <input class="input mono" id="nu-protein" type="number" min="0" step="1" placeholder="20" [value]="protein()" (input)="protein.set($any($event.target).value); error.set('')" />
            </div>
            <div class="field">
              <label class="field__label" for="nu-calories">Calories</label>
              <input class="input mono" id="nu-calories" type="number" min="0" step="10" placeholder="320" [value]="calories()" (input)="calories.set($any($event.target).value)" />
            </div>
          </div>
          <div class="field">
            <label class="field__label" for="nu-sub">Details</label>
            <input class="input" id="nu-sub" type="text" placeholder="19:00 · Dinner · Today" [value]="subtitle()" (input)="subtitle.set($any($event.target).value)" />
          </div>
          @if (error()) {<span class="field__error" role="alert">{{ error() }}</span>}
          <div class="cluster cluster--end">
            <button class="btn btn--sm" type="button" (click)="adding.set(false)">Cancel</button>
            <button class="btn btn--primary btn--sm" type="submit">Save meal</button>
          </div>
        </form>
      }
    </tutti-stat-hero>

    <tutti-disclosure-list
      ariaLabel="Nutrition entries"
      filterLabel="Filter Nutrition"
      [filters]="filters"
      [selectedFilter]="filter()"
      [totalItems]="filtered().length"
      [page]="page()"
      [pageSize]="5"
      (filterChange)="setFilter($event)"
      (pageChange)="page.set($event)"
    >
      @for (item of paged(); track item.id) {
        <div class="hq-dueq-item" data-testid="nutrition-row">
          <button class="hq-dueq-row" type="button" [attr.aria-expanded]="expandedId() === item.id" (click)="toggle(item.id)">
            <div class="min-w-0">
              <div class="hq-dueq-row__title truncate">{{ item.title }}</div>
              @if (item.subtitle) {<div class="hq-dueq-row__sub truncate">{{ item.subtitle }}</div>}
            </div>
            <div class="hq-dueq-row__right">
              <div>
                <div class="hq-dueq-row__delta">{{ item.primaryMetric }}</div>
                <div class="hq-dueq-row__bal">{{ item.secondaryMetric || item.status }}</div>
              </div>
            </div>
          </button>
          @if (expandedId() === item.id) {
            <div class="hq-dueq-detail stack stack--sm">
              @if (item.detail) {<p class="text-sm text-muted">{{ item.detail }}</p>}
              <div class="cluster cluster--end">
                <button class="btn btn--ghost btn--sm hq-del-btn" type="button" (click)="store.deleteLifeAreaEntryWithUndo('nutrition', item)">Delete</button>
              </div>
            </div>
          }
        </div>
      } @empty {
        <div class="hq-dueq-detail text-sm text-muted">No entries match this filter.</div>
      }
    </tutti-disclosure-list>
  `,
  styles: `
    .hq-domain-drawer { margin-top: var(--space-4); padding-top: var(--space-4); border-top: var(--border-width-hairline) solid var(--color-border-default); }
    .hq-del-btn { color: var(--color-danger-fg); }
  `,
})
export class NutritionWorkspaceComponent {
  protected readonly store = inject(WorkspaceStore);
  protected readonly filters = FILTERS;
  protected readonly filter = signal('all');
  protected readonly page = signal(1);
  protected readonly expandedId = signal<string | null>(null);
  protected readonly adding = signal(false);
  protected readonly title = signal('');
  protected readonly category = signal<'today' | 'dinners'>('today');
  protected readonly protein = signal('');
  protected readonly calories = signal('');
  protected readonly subtitle = signal('');
  protected readonly error = signal('');

  protected readonly allEntries = computed(() => this.store.entriesForArea('nutrition'));
  protected readonly todayEntries = computed(() => this.allEntries().filter((e) => e.category === 'today'));
  protected readonly totalProtein = computed(() =>
    Math.round(this.todayEntries().reduce((s, e) => s + e.numericValue, 0)),
  );
  protected readonly totalCalories = computed(() =>
    Math.round(this.todayEntries().reduce((s, e) => s + e.secondaryNumericValue, 0)),
  );

  protected readonly heroValue = computed(() => {
    const goal = this.store.nutritionState().proteinGoalGrams;
    return `${this.totalProtein()} / ${goal}g protein`;
  });

  protected readonly heroBreakdown = computed(() => {
    const ns = this.store.nutritionState();
    const kcal = this.totalCalories().toLocaleString('en-US');
    const goal = ns.calorieGoal.toLocaleString('en-US');
    return `${kcal} / ${goal} kcal · 185g carbs · 52g fat · ${ns.waterLiters.toFixed(1)} / ${ns.waterGoalLiters.toFixed(1)}L water`;
  });

  protected readonly filtered = computed(() => {
    const f = this.filter();
    return f === 'all' ? this.allEntries() : this.allEntries().filter((e) => e.category.toLowerCase() === f);
  });

  protected readonly paged = computed(() => {
    const start = (this.page() - 1) * 5;
    return this.filtered().slice(start, start + 5);
  });

  protected setFilter(id: string): void {
    this.filter.set(id);
    this.page.set(1);
  }

  protected toggle(id: string): void {
    this.expandedId.update((cur) => (cur === id ? null : id));
  }

  protected async submit(event: Event): Promise<void> {
    event.preventDefault();
    const t = this.title().trim();
    if (!t) {
      this.error.set('Enter a meal name.');
      return;
    }
    const p = Number(this.protein());
    const cal = Number(this.calories());
    if (!Number.isFinite(p) || p < 0 || !Number.isFinite(cal) || cal < 0) {
      this.error.set('Enter valid non-negative numbers for protein and calories.');
      return;
    }
    const cat = this.category();
    const isToday = cat === 'today';
    const created = await this.store.addLifeAreaEntry(
      'nutrition',
      {
        title: t,
        category: cat,
        subtitle: this.subtitle().trim() || (isToday ? 'Today · Logged' : 'Weeknight dinners'),
        primaryMetric: `${Math.round(p)}g P`,
        secondaryMetric: `${Math.round(cal)} kcal`,
        numericValue: Math.round(p),
        secondaryNumericValue: Math.round(cal),
        checked: isToday,
        status: isToday ? 'Logged' : 'Planned',
      },
      `Logged "${t}"`,
    );
    if (created) {
      this.title.set('');
      this.protein.set('');
      this.calories.set('');
      this.subtitle.set('');
      this.error.set('');
      this.adding.set(false);
    }
  }
}
