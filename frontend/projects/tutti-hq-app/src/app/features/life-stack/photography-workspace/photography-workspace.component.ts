import { ChangeDetectionStrategy, Component, computed, inject, signal, viewChild } from '@angular/core';
import {
  TuttiConfirmDialogComponent,
  TuttiDisclosureFilterOption,
  TuttiDisclosureListComponent,
  TuttiStatHeroComponent,
} from '@tutti/ui';
import { LifeAreaEntry } from '../../../core/models';
import { WorkspaceStore } from '../../../core/workspace-store';

const FILTERS: TuttiDisclosureFilterOption[] = [
  { id: 'all', label: 'All' },
  { id: 'booked', label: 'Booked' },
  { id: 'editing', label: 'Editing' },
  { id: 'delivered', label: 'Delivered' },
];

/** Bespoke Photography shoot pipeline workspace (L2-019, L2-032, L2-048, L2-049). */
@Component({
  selector: 'hq-photography-workspace',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TuttiConfirmDialogComponent, TuttiDisclosureListComponent, TuttiStatHeroComponent],
  template: `
    <tutti-stat-hero [value]="heroValue()" [breakdown]="heroBreakdown()" ariaLabel="Photography pipeline">
      <button
        heroActions
        class="hq-dueq-btn hq-dueq-btn--signal"
        type="button"
        [attr.aria-expanded]="adding()"
        (click)="adding.set(!adding())"
        data-testid="book-shoot-btn"
      >
        + Book shoot
      </button>
      @if (adding()) {
        <form heroDrawer class="hq-domain-drawer stack stack--sm" novalidate (submit)="submit($event)" data-testid="book-shoot-form">
          <div class="form-grid form-grid--2">
            <div class="field">
              <label class="field__label" for="ph-title">Client / session</label>
              <input class="input" id="ph-title" type="text" placeholder="Nguyen Family — Sunset" [value]="title()" (input)="title.set($any($event.target).value); error.set('')" />
            </div>
            <div class="field">
              <label class="field__label" for="ph-price">Package ($)</label>
              <input class="input mono" id="ph-price" type="number" min="0" step="25" [value]="price()" (input)="price.set($any($event.target).value)" />
            </div>
          </div>
          <div class="form-grid form-grid--2">
            <div class="field">
              <label class="field__label" for="ph-sub">Date &amp; location</label>
              <input class="input" id="ph-sub" type="text" placeholder="Jan 25 · Trinity Bellwoods" [value]="subtitle()" (input)="subtitle.set($any($event.target).value)" />
            </div>
            <div class="field">
              <label class="field__label" for="ph-due">Balance due ($)</label>
              <input class="input mono" id="ph-due" type="number" min="0" step="25" [value]="balanceDue()" (input)="balanceDue.set($any($event.target).value)" />
            </div>
          </div>
          @if (error()) {<span class="field__error" role="alert">{{ error() }}</span>}
          <div class="cluster cluster--end">
            <button class="btn btn--sm" type="button" (click)="adding.set(false)">Cancel</button>
            <button class="btn btn--primary btn--sm" type="submit">Save shoot</button>
          </div>
        </form>
      }
    </tutti-stat-hero>

    <tutti-disclosure-list
      ariaLabel="Photography entries"
      filterLabel="Filter Photography"
      [filters]="filters"
      [selectedFilter]="filter()"
      [totalItems]="filtered().length"
      [page]="page()"
      [pageSize]="5"
      (filterChange)="setFilter($event)"
      (pageChange)="page.set($event)"
    >
      @for (s of paged(); track s.id) {
        <div class="hq-dueq-item" data-testid="photography-row">
          <button class="hq-dueq-row" type="button" [attr.aria-expanded]="expandedId() === s.id" (click)="toggle(s.id)">
            <div class="min-w-0">
              <div class="hq-dueq-row__title truncate">{{ s.title }}</div>
              @if (s.subtitle) {<div class="hq-dueq-row__sub truncate">{{ s.subtitle }}</div>}
            </div>
            <div class="hq-dueq-row__right">
              <div>
                <div class="hq-dueq-row__delta">{{ s.primaryMetric }}</div>
                <div class="hq-dueq-row__bal">{{ s.secondaryMetric || s.status }}</div>
              </div>
            </div>
          </button>
          @if (expandedId() === s.id) {
            <div class="hq-dueq-detail stack stack--sm">
              @if (s.detail) {<p class="text-sm text-muted">{{ s.detail }}</p>}
              <div class="cluster cluster--end">
                @if (s.category !== 'delivered') {
                  <button class="btn btn--sm" type="button" (click)="advance(s)">
                    {{ s.category === 'booked' ? 'Move to Editing' : 'Mark Delivered' }}
                  </button>
                }
                <button class="btn btn--ghost btn--sm hq-del-btn" type="button" (click)="askDelete(s)">Delete</button>
              </div>
            </div>
          }
        </div>
      } @empty {
        <div class="hq-dueq-detail text-sm text-muted">No shoots match this filter.</div>
      }
    </tutti-disclosure-list>

    <tutti-confirm-dialog
      #confirmDlg
      heading="Delete shoot?"
      [text]="pendingDelete() ? 'Removes “' + pendingDelete()!.title + '” from your Photography pipeline.' : ''"
      confirmLabel="Delete"
      (confirmed)="confirmDelete()"
    />
  `,
  styles: `
    .hq-domain-drawer { margin-top: var(--space-4); padding-top: var(--space-4); border-top: var(--border-width-hairline) solid var(--color-border-default); }
    .hq-del-btn { color: var(--color-danger-fg); }
  `,
})
export class PhotographyWorkspaceComponent {
  protected readonly store = inject(WorkspaceStore);
  protected readonly filters = FILTERS;
  private readonly confirmDlg = viewChild<TuttiConfirmDialogComponent>('confirmDlg');

  protected readonly filter = signal('all');
  protected readonly page = signal(1);
  protected readonly expandedId = signal<string | null>(null);
  protected readonly adding = signal(false);
  protected readonly title = signal('');
  protected readonly subtitle = signal('');
  protected readonly price = signal('950');
  protected readonly balanceDue = signal('475');
  protected readonly error = signal('');
  protected readonly pendingDelete = signal<LifeAreaEntry | null>(null);

  protected readonly allShoots = computed(() => this.store.entriesForArea('photography'));
  protected readonly heroValue = computed(() => {
    const total = this.allShoots().reduce((s, e) => s + e.numericValue, 0);
    return `$${total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  });
  protected readonly heroBreakdown = computed(() => {
    const all = this.allShoots();
    const due = all.reduce((s, e) => s + e.secondaryNumericValue, 0);
    const editing = all.filter((e) => e.category.toLowerCase() === 'editing').length;
    return `$${due.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} balance due · ${editing} in editing · ${all.length} ${all.length === 1 ? 'shoot' : 'shoots'}`;
  });
  protected readonly filtered = computed(() => {
    const f = this.filter();
    return f === 'all' ? this.allShoots() : this.allShoots().filter((s) => s.category.toLowerCase() === f);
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
      this.error.set('Enter a client or session title.');
      return;
    }
    if (t.length > 160) {
      this.error.set('Keep the title to 160 characters or fewer.');
      return;
    }
    const numPrice = Math.max(0, Number(this.price()) || 0);
    const numDue = Math.max(0, Number(this.balanceDue()) || 0);
    const created = await this.store.addLifeAreaEntry('photography', {
      title: t,
      category: 'booked',
      subtitle: this.subtitle().trim() || 'Date TBD',
      primaryMetric: `$${numPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      secondaryMetric: numDue > 0 ? `Booked · $${Math.round(numDue)} due` : 'Booked · Paid',
      numericValue: numPrice,
      secondaryNumericValue: numDue,
      status: 'Booked',
    }, `Booked "${t}"`);
    if (created) {
      this.title.set('');
      this.subtitle.set('');
      this.error.set('');
      this.adding.set(false);
    }
  }

  protected advance(shoot: LifeAreaEntry): void {
    const nextCat = shoot.category === 'booked' ? 'editing' : 'delivered';
    const nextStatus = nextCat === 'editing' ? 'Editing' : 'Delivered';
    const nextDue = nextCat === 'delivered' ? 0 : shoot.secondaryNumericValue;
    const nextSec = nextCat === 'delivered' ? 'Delivered · Paid' : `Editing · $${Math.round(nextDue)} due`;
    void this.store.updateLifeAreaEntry('photography', shoot, {
      category: nextCat,
      status: nextStatus,
      secondaryNumericValue: nextDue,
      secondaryMetric: nextSec,
      checked: nextCat === 'delivered',
    }, `Marked "${shoot.title}" ${nextStatus}`);
  }

  protected askDelete(shoot: LifeAreaEntry): void {
    this.pendingDelete.set(shoot);
    this.confirmDlg()?.show();
  }

  protected confirmDelete(): void {
    const target = this.pendingDelete();
    this.pendingDelete.set(null);
    if (target) void this.store.deleteLifeAreaEntryWithUndo('photography', target);
  }
}
