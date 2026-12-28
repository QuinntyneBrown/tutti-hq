import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  TuttiBreadcrumbComponent,
  TuttiDisclosureFilterOption,
  TuttiDisclosureListComponent,
  TuttiIconComponent,
  TuttiMemberAvatarComponent,
  TuttiStatHeroComponent,
  TuttiStateFrameComponent,
} from '@tutti/ui';
import { memberTone } from '../../core/nav';
import { WorkspaceStore } from '../../core/workspace-store';
import { DueQLedgerComponent } from './dueq-ledger/dueq-ledger.component';
import { OggioOutingsComponent } from './oggio-outings/oggio-outings.component';

const KID_FILTERS: TuttiDisclosureFilterOption[] = [
  { id: 'all', label: 'All' },
  { id: 'lessons', label: 'Lessons' },
  { id: 'school', label: 'School' },
  { id: 'gear', label: 'Gear' },
];

const KID_HERO: Record<string, { schedule: string; sizes: string }> = {
  'olivia-brown': {
    schedule: 'Tue Swim · Thu Volleyball',
    sizes: 'Grade 5 · Shoe Y4 · Skates Y3 · Clothes 10–12',
  },
  'makayla-brown': {
    schedule: 'Tue Swim · Wed Gym · Sat Dance',
    sizes: 'Grade 1 · Shoe Y13 · Skates Y12 · Clothes 6X',
  },
};

/** Individual family member workspace under Wife and Kids (L2-021, L2-044, L2-045). */
@Component({
  selector: 'hq-family-member-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    TuttiBreadcrumbComponent,
    TuttiDisclosureListComponent,
    TuttiIconComponent,
    TuttiMemberAvatarComponent,
    TuttiStatHeroComponent,
    TuttiStateFrameComponent,
    DueQLedgerComponent,
    OggioOutingsComponent,
  ],
  template: `
    @switch (store.status()) {
      @case ('loading') {
        <tutti-state-frame state="loading" loadingLabel="Loading family workspace" [rows]="3" />
      }
      @case ('error') {
        <tutti-state-frame state="error" heading="Could not load family workspace" [text]="store.loadError()" actionLabel="Try again" (action)="store.load()" />
      }
      @default {
        @if (member(); as m) {
          @if (m.id === 'vanessa-brown') {
            <div class="hq-vanessa-stage stack stack--lg">
              <div>
                <tutti-breadcrumb [crumbs]="[{ label: 'Life Stack', link: '/life-stack' }, { label: 'Wife and Kids', link: '/life-stack/wife-and-kids' }]" />
                <div class="hq-vanessa-head">
                  <tutti-member-avatar [tone]="memberTone(m.id)" [initials]="m.initials" />
                  <div class="hq-vanessa-head__meta">
                    <h1 class="hq-vanessa-head__title">{{ m.name }}</h1>
                    <span class="text-sm text-muted">{{ m.roleLabel }}</span>
                  </div>
                </div>
              </div>

              <hq-dueq-ledger
                [entries]="store.vanessaEntries()"
                [rules]="store.vanessaRules()"
                (addBill)="store.addDueQBill($event)"
                (addLoan)="store.addDueQLoan($event)"
                (recordPayment)="store.recordDueQPayment($event)"
                (toggleSettled)="store.toggleDueQSettled($event)"
                (deleteEntry)="store.deleteDueQEntry($event)"
                (logRuleDebit)="store.logDueQRuleDebit($event)"
                (toggleRuleFreeMonth)="store.toggleDueQRuleFreeMonth($event)"
              />

              <hq-oggio-outings
                [todayOutings]="store.vanessaTodayOutings()"
                [weekForecast]="store.vanessaWeekForecast()"
                [browseOutings]="store.vanessaBrowseOutings()"
                [savedOutingIds]="store.vanessaSavedOutingIds()"
                (toggleSave)="store.toggleSaveOuting($event)"
              />
            </div>
          } @else {
            <div class="hq-stage-sm stack stack--lg">
              <div>
                <tutti-breadcrumb [crumbs]="[{ label: 'Life Stack', link: '/life-stack' }, { label: 'Wife and Kids', link: '/life-stack/wife-and-kids' }]" />
                <div class="hq-vanessa-head">
                  <tutti-member-avatar [tone]="memberTone(m.id)" [initials]="m.initials" />
                  <div class="hq-vanessa-head__meta">
                    <h1 class="hq-vanessa-head__title">{{ m.name }}</h1>
                    <span class="text-sm text-muted">{{ m.roleLabel }}</span>
                  </div>
                </div>
              </div>

              <tutti-stat-hero
                variant="compact"
                [value]="heroMeta().schedule"
                [breakdown]="heroMeta().sizes"
                [ariaLabel]="m.name + ' weekly schedule'"
              >
                <button heroActions class="btn btn--sm" type="button" [attr.aria-expanded]="adding()" (click)="adding.set(!adding())" data-testid="kid-add-btn">
                  <tutti-icon name="plus" size="sm" /><span>Add item</span>
                </button>
                @if (adding()) {
                  <form heroDrawer class="hq-kid-drawer stack stack--sm" novalidate (submit)="submitItem($event, m.id)" data-testid="kid-add-form">
                    <div class="form-grid form-grid--2">
                      <div class="field">
                        <label class="field__label" [for]="'kid-item-title-' + m.id">Item</label>
                        <input class="input" [id]="'kid-item-title-' + m.id" type="text" placeholder="Pack library books"
                               [value]="newTitle()" (input)="newTitle.set($any($event.target).value); formError.set('')" />
                      </div>
                      <div class="field">
                        <label class="field__label" [for]="'kid-item-cat-' + m.id">Category</label>
                        <select class="select" [id]="'kid-item-cat-' + m.id" [value]="newCat()" (change)="newCat.set($any($event.target).value)">
                          <option value="lessons">Lessons</option>
                          <option value="school">School</option>
                          <option value="gear">Gear</option>
                        </select>
                      </div>
                    </div>
                    <div class="field">
                      <label class="field__label" [for]="'kid-item-sub-' + m.id">Note</label>
                      <input class="input" [id]="'kid-item-sub-' + m.id" type="text" placeholder="Schedule or size note"
                             [value]="newSub()" (input)="newSub.set($any($event.target).value)" />
                    </div>
                    @if (formError()) {
                      <span class="field__error" role="alert">{{ formError() }}</span>
                    }
                    <div class="cluster cluster--end">
                      <button class="btn btn--sm" type="button" (click)="adding.set(false)">Cancel</button>
                      <button class="btn btn--primary btn--sm" type="submit">Save item</button>
                    </div>
                  </form>
                }
              </tutti-stat-hero>

              <tutti-disclosure-list
                [ariaLabel]="m.name + ' tracker'"
                filterLabel="Filter items"
                [filters]="filters"
                [selectedFilter]="filter()"
                [totalItems]="filteredItems().length"
                [page]="page()"
                [pageSize]="5"
                (filterChange)="setFilter($event)"
                (pageChange)="page.set($event)"
              >
                @for (item of pagedItems(); track item.id) {
                  <div class="hq-dueq-item" data-testid="kid-tracker-row">
                    <button class="hq-dueq-row" type="button" [attr.aria-expanded]="expandedId() === item.id" (click)="toggleExpand(item.id)">
                      <div class="min-w-0">
                        <div class="hq-dueq-row__title truncate" [class.hq-kid-done]="item.checked">{{ item.title }}</div>
                        @if (item.subtitle) {
                          <div class="hq-dueq-row__sub truncate">{{ item.subtitle }}</div>
                        }
                      </div>
                      <div class="hq-dueq-row__right">
                        <span class="mono text-caption text-muted">{{ item.primaryMetric || item.status }}</span>
                        <span class="text-muted" aria-hidden="true"><tutti-icon [name]="expandedId() === item.id ? 'chevron-down' : 'chevron-right'" size="sm" /></span>
                      </div>
                    </button>
                    @if (expandedId() === item.id) {
                      <div class="hq-dueq-detail stack stack--sm">
                        @if (item.detail) {<p class="text-sm text-muted">{{ item.detail }}</p>}
                        <div class="cluster cluster--end">
                          <button class="btn btn--sm" type="button" (click)="toggleDone(m.id, item)">
                            {{ item.checked ? 'Mark open' : 'Mark done' }}
                          </button>
                          <button class="btn btn--ghost btn--sm hq-del-btn" type="button" (click)="store.deleteLifeAreaEntryWithUndo(m.id, item)">
                            <tutti-icon name="trash" size="sm" /><span>Delete</span>
                          </button>
                        </div>
                      </div>
                    }
                  </div>
                } @empty {
                  <div class="hq-dueq-detail text-sm text-muted">No items in this category.</div>
                }
              </tutti-disclosure-list>
            </div>
          }
        } @else {
          <div class="stack stack--sm">
            <tutti-state-frame state="empty" icon="heart" heading="Family member not found" text="Choose Vanessa, Olivia, or Makayla under Wife and Kids." />
            <div>
              <a class="btn" routerLink="/life-stack/wife-and-kids">Back to Wife and Kids</a>
            </div>
          </div>
        }
      }
    }
  `,
  styles: `
    .hq-kid-drawer { margin-top: var(--space-4); padding-top: var(--space-4); border-top: var(--border-width-hairline) solid var(--color-border-default); }
    .hq-kid-done { text-decoration: line-through; opacity: 0.65; }
    .hq-del-btn { color: var(--color-danger-fg); }
  `,
})
export class FamilyMemberPage {
  readonly memberId = input.required<string>();
  protected readonly store = inject(WorkspaceStore);
  protected readonly memberTone = memberTone;
  protected readonly filters = KID_FILTERS;

  protected readonly filter = signal('all');
  protected readonly page = signal(1);
  protected readonly expandedId = signal<string | null>(null);
  protected readonly adding = signal(false);
  protected readonly newTitle = signal('');
  protected readonly newCat = signal('school');
  protected readonly newSub = signal('');
  protected readonly formError = signal('');

  protected readonly member = computed(() => this.store.familyMembers().find((m) => m.id === this.memberId()) ?? null);
  protected readonly heroMeta = computed(() => KID_HERO[this.memberId()] ?? { schedule: 'Weekly rhythm', sizes: '' });

  protected readonly filteredItems = computed(() => {
    const f = this.filter();
    const all = this.store.entriesForArea(this.memberId());
    return f === 'all' ? all : all.filter((e) => e.category.toLowerCase() === f);
  });

  protected readonly pagedItems = computed(() => {
    const start = (this.page() - 1) * 5;
    return this.filteredItems().slice(start, start + 5);
  });

  protected setFilter(id: string): void {
    this.filter.set(id);
    this.page.set(1);
  }

  protected toggleExpand(id: string): void {
    this.expandedId.update((cur) => (cur === id ? null : id));
  }

  protected async submitItem(event: Event, areaId: string): Promise<void> {
    event.preventDefault();
    const title = this.newTitle().trim();
    if (!title) {
      this.formError.set('Enter an item title.');
      return;
    }
    if (title.length > 160) {
      this.formError.set('Keep the item title to 160 characters or fewer.');
      return;
    }
    const created = await this.store.addLifeAreaEntry(areaId, {
      title,
      category: this.newCat(),
      subtitle: this.newSub().trim(),
      primaryMetric: 'Active',
      status: 'Active',
    });
    if (created) {
      this.newTitle.set('');
      this.newSub.set('');
      this.formError.set('');
      this.adding.set(false);
      this.page.set(1);
    }
  }

  protected toggleDone(areaId: string, item: { id: string; checked: boolean; status: string } & Record<string, any>): void {
    const next = !item.checked;
    void this.store.updateLifeAreaEntry(areaId, item as any, {
      checked: next,
      status: next ? 'Done' : 'Active',
      primaryMetric: next ? 'Done' : 'Active',
    });
  }
}
