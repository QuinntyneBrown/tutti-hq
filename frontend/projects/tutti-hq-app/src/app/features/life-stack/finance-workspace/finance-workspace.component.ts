import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import {
  TuttiDisclosureFilterOption,
  TuttiDisclosureListComponent,
  TuttiStatHeroComponent,
} from '@tutti/ui';
import { LifeAreaEntry } from '../../../core/models';
import { WorkspaceStore } from '../../../core/workspace-store';

const FILTERS: TuttiDisclosureFilterOption[] = [
  { id: 'all', label: 'All' },
  { id: 'tax', label: 'Tax reserves' },
  { id: 'savings', label: 'Savings' },
  { id: 'subscriptions', label: 'Subscriptions' },
];

/** Bespoke Finance and Saving workspace for Q4 savings rate, tax reserves, and subscriptions (L2-019, L2-032, L2-048). */
@Component({
  selector: 'hq-finance-workspace',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TuttiDisclosureListComponent, TuttiStatHeroComponent],
  template: `
    <tutti-stat-hero value="34.2%" [breakdown]="heroBreakdown()" ariaLabel="Finance and Saving summary">
      <button
        heroActions
        class="hq-dueq-btn hq-dueq-btn--signal"
        type="button"
        [attr.aria-expanded]="adding()"
        (click)="adding.set(!adding())"
        data-testid="record-transfer-btn"
      >
        + Record transfer
      </button>
      @if (adding()) {
        <form heroDrawer class="hq-domain-drawer stack stack--sm" novalidate (submit)="submit($event)" data-testid="record-transfer-form">
          <div class="form-grid form-grid--2">
            <div class="field">
              <label class="field__label" for="fi-title">Description</label>
              <input class="input" id="fi-title" type="text" placeholder="Q4 Tax Vault Sweep" [value]="title()" (input)="title.set($any($event.target).value); error.set('')" />
            </div>
            <div class="field">
              <label class="field__label" for="fi-cat">Category</label>
              <select class="select" id="fi-cat" [value]="category()" (change)="category.set($any($event.target).value)">
                <option value="savings">Savings</option>
                <option value="tax">Tax reserves</option>
                <option value="subscriptions">Subscriptions</option>
              </select>
            </div>
          </div>
          <div class="form-grid form-grid--2">
            <div class="field">
              <label class="field__label" for="fi-amount">Amount ($)</label>
              <input class="input mono" id="fi-amount" type="number" min="0" step="0.01" placeholder="1500.00" [value]="amount()" (input)="amount.set($any($event.target).value); error.set('')" />
            </div>
            <div class="field">
              <label class="field__label" for="fi-sub">Account / note</label>
              <input class="input" id="fi-sub" type="text" placeholder="EQ Bank Tax Vault · Dec 31" [value]="subtitle()" (input)="subtitle.set($any($event.target).value)" />
            </div>
          </div>
          @if (error()) {<span class="field__error" role="alert">{{ error() }}</span>}
          <div class="cluster cluster--end">
            <button class="btn btn--sm" type="button" (click)="adding.set(false)">Cancel</button>
            <button class="btn btn--primary btn--sm" type="submit">Save transfer</button>
          </div>
        </form>
      }
    </tutti-stat-hero>

    <tutti-disclosure-list
      ariaLabel="Finance and Saving entries"
      filterLabel="Filter Finance and Saving"
      [filters]="filters"
      [selectedFilter]="filter()"
      [totalItems]="filtered().length"
      [page]="page()"
      [pageSize]="5"
      (filterChange)="setFilter($event)"
      (pageChange)="page.set($event)"
    >
      @for (item of paged(); track item.id) {
        <div class="hq-dueq-item" data-testid="finance-row">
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
                @if (item.category !== 'subscriptions') {
                  <button class="btn btn--sm" type="button" (click)="toggleSettled(item)" data-testid="finance-settle-btn">
                    {{ item.checked ? 'Mark pending' : 'Mark settled' }}
                  </button>
                }
                <button class="btn btn--ghost btn--sm hq-del-btn" type="button" (click)="store.deleteLifeAreaEntryWithUndo('finance-and-saving', item)">Delete</button>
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
export class FinanceWorkspaceComponent {
  protected readonly store = inject(WorkspaceStore);
  protected readonly filters = FILTERS;
  protected readonly filter = signal('all');
  protected readonly page = signal(1);
  protected readonly expandedId = signal<string | null>(null);
  protected readonly adding = signal(false);
  protected readonly title = signal('');
  protected readonly category = signal<'savings' | 'tax' | 'subscriptions'>('savings');
  protected readonly amount = signal('');
  protected readonly subtitle = signal('');
  protected readonly error = signal('');

  protected readonly allEntries = computed(() => this.store.entriesForArea('finance-and-saving'));

  protected readonly heroBreakdown = computed(() => {
    const entries = this.allEntries();
    const saved = entries.filter((e) => e.category === 'savings' && e.checked).reduce((s, e) => s + e.numericValue, 0);
    const taxDue = entries.filter((e) => e.category === 'tax' && !e.checked).reduce((s, e) => s + e.numericValue, 0);
    const subs = entries.filter((e) => e.category === 'subscriptions' && e.checked).reduce((s, e) => s + e.numericValue, 0);
    const savedStr = `$${saved.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} saved Q4`;
    const taxStr = taxDue > 0
      ? `$${taxDue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} tax due Dec 31`
      : 'Tax reserve settled';
    return `${savedStr} · ${taxStr} · $${Math.round(subs).toLocaleString('en-US')}/mo subs`;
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

  protected async toggleSettled(item: LifeAreaEntry): Promise<void> {
    const nextChecked = !item.checked;
    const status = nextChecked ? 'Settled' : 'Pending';
    await this.store.updateLifeAreaEntry(
      'finance-and-saving',
      item,
      { checked: nextChecked, status, secondaryMetric: status },
      `Marked "${item.title}" ${status.toLowerCase()}`,
    );
  }

  protected async submit(event: Event): Promise<void> {
    event.preventDefault();
    const t = this.title().trim();
    if (!t) {
      this.error.set('Enter a description.');
      return;
    }
    const amt = Number(this.amount());
    if (!Number.isFinite(amt) || amt <= 0) {
      this.error.set('Enter a positive dollar amount.');
      return;
    }
    const cat = this.category();
    const isSub = cat === 'subscriptions';
    const isTax = cat === 'tax';
    const status = isSub ? 'Active' : isTax ? 'Pending' : 'Settled';
    const created = await this.store.addLifeAreaEntry(
      'finance-and-saving',
      {
        title: t,
        category: cat,
        subtitle: this.subtitle().trim() || (isSub ? 'Monthly' : isTax ? 'EQ Bank Tax Vault' : 'Savings transfer'),
        primaryMetric: `$${amt.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
        secondaryMetric: status,
        numericValue: amt,
        status,
        checked: !isTax,
      },
      `Recorded "${t}"`,
    );
    if (created) {
      this.title.set('');
      this.amount.set('');
      this.subtitle.set('');
      this.error.set('');
      this.adding.set(false);
    }
  }
}
