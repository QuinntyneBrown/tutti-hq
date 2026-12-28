import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import {
  TuttiDisclosureFilterOption,
  TuttiDisclosureListComponent,
  TuttiIconComponent,
  TuttiStatHeroComponent,
  TuttiStateFrameComponent,
} from '@tutti/ui';
import { LifeAreaEntry } from '../../../core/models';
import { WorkspaceStore } from '../../../core/workspace-store';

const FILTERS: TuttiDisclosureFilterOption[] = [
  { id: 'need', label: 'Need' },
  { id: 'bought', label: 'Bought' },
  { id: 'Costco', label: 'Costco' },
  { id: 'Market', label: 'Market' },
  { id: 'B&H Photo', label: 'B&H Photo' },
];

const STORES = ['Costco', 'Market', 'B&H Photo'] as const;

/** Bespoke Shopping store checklist workspace with Clear bought Undo (L2-007, L2-019, L2-032, L2-048, L2-049). */
@Component({
  selector: 'hq-shopping-workspace',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TuttiDisclosureListComponent, TuttiIconComponent, TuttiStatHeroComponent, TuttiStateFrameComponent],
  template: `
    <tutti-stat-hero [value]="heroValue()" [breakdown]="heroBreakdown()" ariaLabel="Shopping summary">
      @if (boughtCount() > 0) {
        <button
          heroActions
          class="hq-dueq-btn"
          type="button"
          (click)="store.clearBoughtShopping()"
          data-testid="clear-bought-btn"
        >
          Clear bought ({{ boughtCount() }})
        </button>
      }
      <button
        heroActions
        class="hq-dueq-btn hq-dueq-btn--signal"
        type="button"
        [attr.aria-expanded]="adding()"
        (click)="adding.set(!adding())"
        data-testid="add-shop-btn"
      >
        + Add item
      </button>
      @if (adding()) {
        <form heroDrawer class="hq-domain-drawer stack stack--sm" novalidate (submit)="submit($event)" data-testid="add-shop-form">
          <div class="form-grid form-grid--2">
            <div class="field">
              <label class="field__label" for="sh-title">Item</label>
              <input class="input" id="sh-title" type="text" placeholder="Organic Blueberries" [value]="title()" (input)="title.set($any($event.target).value); error.set('')" />
            </div>
            <div class="field">
              <label class="field__label" for="sh-store">Store</label>
              <select class="select" id="sh-store" [value]="storeName()" (change)="storeName.set($any($event.target).value)">
                @for (s of stores; track s) {
                  <option [value]="s">{{ s }}</option>
                }
              </select>
            </div>
          </div>
          <div class="form-grid form-grid--2">
            <div class="field">
              <label class="field__label" for="sh-price">Est. price ($)</label>
              <input class="input mono" id="sh-price" type="number" min="0" step="0.01" placeholder="14.00" [value]="price()" (input)="price.set($any($event.target).value); error.set('')" />
            </div>
            <div class="field">
              <label class="field__label" for="sh-sub">Note</label>
              <input class="input" id="sh-sub" type="text" placeholder="2 pints · Breakfast staples" [value]="subtitle()" (input)="subtitle.set($any($event.target).value)" />
            </div>
          </div>
          @if (error()) {<span class="field__error" role="alert">{{ error() }}</span>}
          <div class="cluster cluster--end">
            <button class="btn btn--sm" type="button" (click)="adding.set(false)">Cancel</button>
            <button class="btn btn--primary btn--sm" type="submit">Save item</button>
          </div>
        </form>
      }
    </tutti-stat-hero>

    <tutti-disclosure-list
      ariaLabel="Shopping entries"
      filterLabel="Filter Shopping"
      [filters]="filters"
      [selectedFilter]="filter()"
      [totalItems]="filtered().length"
      [page]="page()"
      [pageSize]="5"
      (filterChange)="setFilter($event)"
      (pageChange)="page.set($event)"
    >
      @for (item of paged(); track item.id) {
        <div class="hq-dueq-item" data-testid="shopping-row">
          <div class="hq-shop-row">
            <button
              class="hq-shop-check"
              type="button"
              [attr.aria-pressed]="item.checked"
              [attr.aria-label]="'Mark ' + item.title + (item.checked ? ' needed' : ' bought')"
              (click)="toggleBought(item)"
              data-testid="shop-check"
            >
              @if (item.checked) {
                <tutti-icon name="check" size="sm" />
              }
            </button>
            <button
              class="hq-shop-row__btn"
              type="button"
              [attr.aria-expanded]="expandedId() === item.id"
              (click)="toggle(item.id)"
            >
              <div class="min-w-0">
                <div class="hq-dueq-row__title truncate" [class.hq-shop-done]="item.checked">{{ item.title }}</div>
                @if (item.subtitle) {<div class="hq-dueq-row__sub truncate">{{ item.subtitle }}</div>}
              </div>
              <div class="hq-dueq-row__right">
                <div>
                  <div class="hq-dueq-row__delta">{{ item.primaryMetric }}</div>
                  <div class="hq-dueq-row__bal">{{ item.checked ? 'Bought' : 'Need' }}</div>
                </div>
              </div>
            </button>
          </div>
          @if (expandedId() === item.id) {
            <div class="hq-dueq-detail stack stack--sm">
              @if (item.detail) {<p class="text-sm text-muted">{{ item.detail }}</p>}
              <div class="cluster cluster--end">
                <button class="btn btn--ghost btn--sm hq-del-btn" type="button" (click)="store.deleteLifeAreaEntryWithUndo('shopping', item)">Delete</button>
              </div>
            </div>
          }
        </div>
      } @empty {
        <div class="hq-shop-empty">
          <tutti-state-frame
            state="no-results"
            heading="No items for this store"
            text="Switch back to Need or add a new item."
            actionLabel="Show Need"
            (action)="setFilter('need')"
          />
        </div>
      }
    </tutti-disclosure-list>
  `,
  styles: `
    .hq-domain-drawer { margin-top: var(--space-4); padding-top: var(--space-4); border-top: var(--border-width-hairline) solid var(--color-border-default); }
    .hq-shop-done { text-decoration: line-through; color: var(--color-fg-muted); }
    .hq-shop-empty { padding: var(--space-4); }
    .hq-del-btn { color: var(--color-danger-fg); }
  `,
})
export class ShoppingWorkspaceComponent {
  protected readonly store = inject(WorkspaceStore);
  protected readonly filters = FILTERS;
  protected readonly stores = STORES;
  protected readonly filter = signal('need');
  protected readonly page = signal(1);
  protected readonly expandedId = signal<string | null>(null);
  protected readonly adding = signal(false);
  protected readonly title = signal('');
  protected readonly storeName = signal<string>('Costco');
  protected readonly price = signal('');
  protected readonly subtitle = signal('');
  protected readonly error = signal('');

  protected readonly allEntries = computed(() => this.store.entriesForArea('shopping'));
  protected readonly needed = computed(() => this.allEntries().filter((e) => !e.checked));
  protected readonly boughtCount = computed(() => this.allEntries().filter((e) => e.checked).length);

  protected readonly heroValue = computed(() => {
    const n = this.needed().length;
    return `${n} ${n === 1 ? 'item' : 'items'}`;
  });

  protected readonly heroBreakdown = computed(() => {
    const list = this.needed();
    const counts = new Map<string, number>();
    for (const s of STORES) counts.set(s, 0);
    for (const item of list) {
      counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
    }
    const parts = Array.from(counts.entries())
      .filter(([, c]) => c > 0)
      .map(([name, c]) => `${name} (${c})`);
    const total = list.reduce((s, e) => s + e.numericValue, 0);
    parts.push(`$${total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} est.`);
    return parts.join(' · ');
  });

  protected readonly filtered = computed(() => {
    const f = this.filter();
    const all = this.allEntries();
    if (f === 'need') return all.filter((e) => !e.checked);
    if (f === 'bought') return all.filter((e) => e.checked);
    return all.filter((e) => !e.checked && e.category.toLowerCase() === f.toLowerCase());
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

  protected async toggleBought(item: LifeAreaEntry): Promise<void> {
    const nextChecked = !item.checked;
    await this.store.updateLifeAreaEntry(
      'shopping',
      item,
      { checked: nextChecked, status: nextChecked ? 'Bought' : 'Need', secondaryMetric: nextChecked ? 'Bought' : 'Need' },
      nextChecked ? `Marked "${item.title}" bought` : `Moved "${item.title}" back to Need`,
    );
  }

  protected async submit(event: Event): Promise<void> {
    event.preventDefault();
    const t = this.title().trim();
    if (!t) {
      this.error.set('Enter an item name.');
      return;
    }
    const est = Number(this.price() || '0');
    if (!Number.isFinite(est) || est < 0) {
      this.error.set('Enter a valid non-negative price.');
      return;
    }
    const st = this.storeName();
    const sub = this.subtitle().trim();
    const created = await this.store.addLifeAreaEntry(
      'shopping',
      {
        title: t,
        category: st,
        subtitle: sub ? `${st} · ${sub}` : st,
        primaryMetric: `$${est.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
        secondaryMetric: 'Need',
        numericValue: est,
        status: 'Need',
        checked: false,
      },
      `Added "${t}"`,
    );
    if (created) {
      this.title.set('');
      this.price.set('');
      this.subtitle.set('');
      this.error.set('');
      this.adding.set(false);
    }
  }
}
