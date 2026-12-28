import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import {
  TuttiDisclosureFilterOption,
  TuttiDisclosureListComponent,
  TuttiStatHeroComponent,
} from '@tutti/ui';
import { WorkspaceStore } from '../../../core/workspace-store';

const FILTERS: TuttiDisclosureFilterOption[] = [
  { id: 'all', label: 'All' },
  { id: 'cycling', label: 'Cycling' },
  { id: 'strength', label: 'Strength' },
  { id: 'checkups', label: 'Checkups' },
];

/** Bespoke Health workouts and checkups workspace (L2-019, L2-032, L2-048). */
@Component({
  selector: 'hq-health-workspace',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TuttiDisclosureListComponent, TuttiStatHeroComponent],
  template: `
    <tutti-stat-hero [value]="heroValue()" breakdown="195m Zone 2 · 222W avg · 7h 42m sleep · 54 bpm RHR" ariaLabel="Health sessions">
      <button
        heroActions
        class="hq-dueq-btn hq-dueq-btn--signal"
        type="button"
        [attr.aria-expanded]="adding()"
        (click)="adding.set(!adding())"
        data-testid="log-workout-btn"
      >
        + Log workout
      </button>
      @if (adding()) {
        <form heroDrawer class="hq-domain-drawer stack stack--sm" novalidate (submit)="submit($event)" data-testid="log-workout-form">
          <div class="form-grid form-grid--2">
            <div class="field">
              <label class="field__label" for="hl-title">Session</label>
              <input class="input" id="hl-title" type="text" placeholder="45m Zone 2 Ride" [value]="title()" (input)="title.set($any($event.target).value); error.set('')" />
            </div>
            <div class="field">
              <label class="field__label" for="hl-cat">Type</label>
              <select class="select" id="hl-cat" [value]="category()" (change)="category.set($any($event.target).value)">
                <option value="cycling">Cycling</option>
                <option value="strength">Strength</option>
                <option value="checkups">Checkups</option>
              </select>
            </div>
          </div>
          <div class="form-grid form-grid--2">
            <div class="field">
              <label class="field__label" for="hl-metric">Metric</label>
              <input class="input mono" id="hl-metric" type="text" placeholder="45 min" [value]="metric()" (input)="metric.set($any($event.target).value)" />
            </div>
            <div class="field">
              <label class="field__label" for="hl-sub">Details</label>
              <input class="input" id="hl-sub" type="text" placeholder="220W · 138 bpm" [value]="subtitle()" (input)="subtitle.set($any($event.target).value)" />
            </div>
          </div>
          @if (error()) {<span class="field__error" role="alert">{{ error() }}</span>}
          <div class="cluster cluster--end">
            <button class="btn btn--sm" type="button" (click)="adding.set(false)">Cancel</button>
            <button class="btn btn--primary btn--sm" type="submit">Save workout</button>
          </div>
        </form>
      }
    </tutti-stat-hero>

    <tutti-disclosure-list
      ariaLabel="Health entries"
      filterLabel="Filter Health"
      [filters]="filters"
      [selectedFilter]="filter()"
      [totalItems]="filtered().length"
      [page]="page()"
      [pageSize]="5"
      (filterChange)="setFilter($event)"
      (pageChange)="page.set($event)"
    >
      @for (item of paged(); track item.id) {
        <div class="hq-dueq-item" data-testid="health-row">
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
                <button class="btn btn--ghost btn--sm hq-del-btn" type="button" (click)="store.deleteLifeAreaEntryWithUndo('health', item)">Delete</button>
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
export class HealthWorkspaceComponent {
  protected readonly store = inject(WorkspaceStore);
  protected readonly filters = FILTERS;
  protected readonly filter = signal('all');
  protected readonly page = signal(1);
  protected readonly expandedId = signal<string | null>(null);
  protected readonly adding = signal(false);
  protected readonly title = signal('');
  protected readonly category = signal('cycling');
  protected readonly metric = signal('45 min');
  protected readonly subtitle = signal('');
  protected readonly error = signal('');

  protected readonly allEntries = computed(() => this.store.entriesForArea('health'));
  protected readonly completedCount = computed(() =>
    this.allEntries().filter((e) => e.checked && (e.category === 'cycling' || e.category === 'strength')).length,
  );
  protected readonly heroValue = computed(() => `${this.completedCount()} / 5 sessions`);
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
      this.error.set('Enter a workout or checkup title.');
      return;
    }
    const cat = this.category();
    const isCheckup = cat === 'checkups';
    const created = await this.store.addLifeAreaEntry('health', {
      title: t,
      category: cat,
      subtitle: `Today · ${cat[0].toUpperCase() + cat.slice(1)}`,
      primaryMetric: this.metric().trim() || (isCheckup ? 'Scheduled' : '45 min'),
      secondaryMetric: this.subtitle().trim() || (isCheckup ? '' : 'Completed'),
      numericValue: isCheckup ? 0 : 1,
      checked: !isCheckup,
      status: isCheckup ? 'Scheduled' : 'Completed',
    }, `Logged "${t}"`);
    if (created) {
      this.title.set('');
      this.subtitle.set('');
      this.error.set('');
      this.adding.set(false);
    }
  }
}
