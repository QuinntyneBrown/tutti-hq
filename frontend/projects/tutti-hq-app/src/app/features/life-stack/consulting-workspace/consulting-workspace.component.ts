import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import {
  TuttiDisclosureFilterOption,
  TuttiDisclosureListComponent,
  TuttiStatHeroComponent,
} from '@tutti/ui';
import { WorkspaceStore } from '../../../core/workspace-store';

const FILTERS: TuttiDisclosureFilterOption[] = [
  { id: 'all', label: 'All' },
  { id: 'hours', label: 'Hours' },
  { id: 'prs', label: 'PRs' },
  { id: 'invoices', label: 'Invoices' },
];

/** Bespoke Software Consulting workspace (L2-019, L2-032, L2-048). */
@Component({
  selector: 'hq-consulting-workspace',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TuttiDisclosureListComponent, TuttiStatHeroComponent],
  template: `
    <tutti-stat-hero [value]="heroValue()" [breakdown]="heroBreakdown()" ariaLabel="Software Consulting hours">
      <button
        heroActions
        class="hq-dueq-btn hq-dueq-btn--signal"
        type="button"
        [attr.aria-expanded]="adding()"
        (click)="adding.set(!adding())"
        data-testid="log-hours-btn"
      >
        + Log hours
      </button>
      @if (adding()) {
        <form heroDrawer class="hq-domain-drawer stack stack--sm" novalidate (submit)="submit($event)" data-testid="log-hours-form">
          <div class="form-grid form-grid--2">
            <div class="field">
              <label class="field__label" for="sc-title">Work summary</label>
              <input class="input" id="sc-title" type="text" placeholder="Architecture review" [value]="title()" (input)="title.set($any($event.target).value); error.set('')" />
            </div>
            <div class="field">
              <label class="field__label" for="sc-hours">Hours</label>
              <input class="input mono" id="sc-hours" type="number" min="0.5" step="0.5" [value]="hours()" (input)="hours.set($any($event.target).value); error.set('')" />
            </div>
          </div>
          @if (error()) {<span class="field__error" role="alert">{{ error() }}</span>}
          <div class="cluster cluster--end">
            <button class="btn btn--sm" type="button" (click)="adding.set(false)">Cancel</button>
            <button class="btn btn--primary btn--sm" type="submit">Save hours</button>
          </div>
        </form>
      }
    </tutti-stat-hero>

    <tutti-disclosure-list
      ariaLabel="Software Consulting entries"
      filterLabel="Filter Software Consulting"
      [filters]="filters"
      [selectedFilter]="filter()"
      [totalItems]="filtered().length"
      [page]="page()"
      [pageSize]="5"
      (filterChange)="setFilter($event)"
      (pageChange)="page.set($event)"
    >
      @for (item of paged(); track item.id) {
        <div class="hq-dueq-item" data-testid="consulting-row">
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
                <button class="btn btn--ghost btn--sm hq-del-btn" type="button" (click)="store.deleteLifeAreaEntryWithUndo('software-consulting', item)">Delete</button>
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
export class ConsultingWorkspaceComponent {
  protected readonly store = inject(WorkspaceStore);
  protected readonly filters = FILTERS;
  protected readonly filter = signal('all');
  protected readonly page = signal(1);
  protected readonly expandedId = signal<string | null>(null);
  protected readonly adding = signal(false);
  protected readonly title = signal('');
  protected readonly hours = signal('2');
  protected readonly error = signal('');

  protected readonly allEntries = computed(() => this.store.entriesForArea('software-consulting'));
  protected readonly totalHours = computed(() =>
    this.allEntries().filter((e) => e.category === 'hours').reduce((s, e) => s + e.numericValue, 0),
  );
  protected readonly heroValue = computed(() => `${this.totalHours().toFixed(1)} / 36.0 hrs`);
  protected readonly heroBreakdown = computed(() => {
    const unbilled = this.totalHours() * 200;
    return `$${unbilled.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} unbilled ($200/hr) · Northstar Eng Retainer`;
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
    const h = Number(this.hours());
    if (!t) {
      this.error.set('Enter a work summary.');
      return;
    }
    if (!Number.isFinite(h) || h <= 0) {
      this.error.set('Enter hours greater than 0.');
      return;
    }
    const created = await this.store.addLifeAreaEntry('software-consulting', {
      title: t,
      category: 'hours',
      subtitle: 'Today · Northstar Eng',
      primaryMetric: `${h % 1 === 0 ? h : h.toFixed(1)}h`,
      secondaryMetric: `$${(h * 200).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      numericValue: h,
      secondaryNumericValue: h * 200,
      status: 'Unbilled',
    }, `Logged ${h}h to Software Consulting`);
    if (created) {
      this.title.set('');
      this.error.set('');
      this.adding.set(false);
    }
  }
}
