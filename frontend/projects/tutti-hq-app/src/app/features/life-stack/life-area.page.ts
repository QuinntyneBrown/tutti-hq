import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  TuttiBreadcrumbComponent,
  TuttiDisclosureFilterOption,
  TuttiDisclosureListComponent,
  TuttiIconComponent,
  TuttiMemberAvatarComponent,
  TuttiPriorityListComponent,
  TuttiStateFrameComponent,
} from '@tutti/ui';
import { LIFE_AREA_ICONS, memberLink, memberTone } from '../../core/nav';
import { SharedFamilyWeekEvent, formatBalanceCad } from '../../core/models';
import { WorkspaceStore } from '../../core/workspace-store';
import { PhotographyWorkspaceComponent } from './photography-workspace/photography-workspace.component';
import { ConsultingWorkspaceComponent } from './consulting-workspace/consulting-workspace.component';
import { HealthWorkspaceComponent } from './health-workspace/health-workspace.component';
import { NutritionWorkspaceComponent } from './nutrition-workspace/nutrition-workspace.component';
import { ShoppingWorkspaceComponent } from './shopping-workspace/shopping-workspace.component';
import { FinanceWorkspaceComponent } from './finance-workspace/finance-workspace.component';

const WEEK_FILTERS: TuttiDisclosureFilterOption[] = [
  { id: 'all', label: 'All' },
  { id: 'lessons', label: 'Lessons' },
  { id: 'together', label: 'Together' },
];

/** Life Stack domain detail workspace with Wife and Kids Shared Family Week (L2-019, L2-020). */
@Component({
  selector: 'hq-life-area-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    TuttiBreadcrumbComponent,
    TuttiDisclosureListComponent,
    TuttiIconComponent,
    TuttiMemberAvatarComponent,
    TuttiPriorityListComponent,
    TuttiStateFrameComponent,
    PhotographyWorkspaceComponent,
    ConsultingWorkspaceComponent,
    HealthWorkspaceComponent,
    NutritionWorkspaceComponent,
    ShoppingWorkspaceComponent,
    FinanceWorkspaceComponent,
  ],
  template: `
    @switch (store.status()) {
      @case ('loading') {
        <tutti-state-frame state="loading" loadingLabel="Loading domain" [rows]="3" />
      }
      @case ('error') {
        <tutti-state-frame state="error" heading="Could not load Life Stack domain" [text]="store.loadError()" actionLabel="Try again" (action)="store.load()" />
      }
      @default {
        @if (area(); as a) {
          @if (a.id === 'wife-and-kids') {
            <div class="hq-stage-sm stack stack--lg">
              <div>
                <tutti-breadcrumb [crumbs]="[{ label: 'Life Stack', link: '/life-stack' }]" />
                <h1 class="hq-screen-title hq-detail-title">{{ a.name }}</h1>
              </div>

              <div class="hq-strip-3" data-testid="family-member-cards">
                @for (m of store.familyMembers(); track m.id) {
                  <a class="hq-member-card" [routerLink]="memberLink(m.id)" [attr.data-member]="m.id">
                    <div class="hq-member-card__head">
                      <div class="hq-member-card__id">
                        <tutti-member-avatar [tone]="memberTone(m.id)" [initials]="m.initials" />
                        <div class="min-w-0">
                          <div class="text-sm font-semibold truncate">{{ m.name }}</div>
                          <div class="text-caption text-muted truncate">{{ m.roleLabel }}</div>
                        </div>
                      </div>
                      <span class="text-muted" aria-hidden="true"><tutti-icon name="chevron-right" size="sm" /></span>
                    </div>
                    <div class="hq-member-card__foot mono">
                      @if (m.id === 'vanessa-brown') {
                        <span class="text-muted">Balance</span>
                        <span data-testid="vanessa-balance"><strong>{{ formatBalanceCad(store.vanessaDueToQBalance()) }}</strong></span>
                      } @else if (m.id === 'olivia-brown') {
                        <span class="text-muted">Lessons</span>
                        <span data-testid="member-lessons"><strong>Tue · Thu</strong></span>
                      } @else {
                        <span class="text-muted">Lessons</span>
                        <span data-testid="member-lessons"><strong>Tue · Wed · Sat</strong></span>
                      }
                    </div>
                  </a>
                }
              </div>

              <tutti-disclosure-list
                ariaLabel="Shared family week"
                filterLabel="Filter family week"
                [filters]="weekFilters"
                [selectedFilter]="weekFilter()"
                [totalItems]="filteredWeek().length"
                [page]="weekPage()"
                [pageSize]="5"
                [showHeader]="true"
                (filterChange)="setWeekFilter($event)"
                (pageChange)="weekPage.set($event)"
              >
                <button listActions class="btn btn--sm" type="button" [attr.aria-expanded]="addingEvent()" (click)="addingEvent.set(!addingEvent())" data-testid="shared-week-add-btn">
                  <tutti-icon name="plus" size="sm" /><span>Add</span>
                </button>

                @if (addingEvent()) {
                  <form class="hq-dueq-detail stack stack--sm" novalidate (submit)="submitEvent($event)" data-testid="shared-week-form">
                    <div class="form-grid form-grid--2">
                      <div class="field">
                        <label class="field__label" for="sfw-time">When</label>
                        <input class="input" id="sfw-time" type="text" placeholder="Sun 14:00" [value]="evTime()" (input)="evTime.set($any($event.target).value); evError.set('')" />
                      </div>
                      <div class="field">
                        <label class="field__label" for="sfw-cat">Category</label>
                        <select class="select" id="sfw-cat" [value]="evCat()" (change)="evCat.set($any($event.target).value)">
                          <option value="together">Together</option>
                          <option value="lessons">Lessons</option>
                        </select>
                      </div>
                    </div>
                    <div class="field">
                      <label class="field__label" for="sfw-title">Event</label>
                      <input class="input" id="sfw-title" type="text" placeholder="Family skating outing" [value]="evTitle()" (input)="evTitle.set($any($event.target).value); evError.set('')" />
                    </div>
                    <div class="field">
                      <label class="field__label" for="sfw-sub">Details</label>
                      <input class="input" id="sfw-sub" type="text" placeholder="All 4 · Location · Driver" [value]="evSub()" (input)="evSub.set($any($event.target).value)" />
                    </div>
                    @if (evError()) {
                      <span class="field__error" role="alert">{{ evError() }}</span>
                    }
                    <div class="cluster cluster--end">
                      <button class="btn btn--sm" type="button" (click)="addingEvent.set(false)">Cancel</button>
                      <button class="btn btn--primary btn--sm" type="submit">Save event</button>
                    </div>
                  </form>
                }

                @for (ev of pagedWeek(); track ev.id) {
                  <div class="hq-dueq-item" data-testid="shared-week-row">
                    <button class="hq-dueq-row" type="button" [attr.aria-expanded]="expandedId() === ev.id" (click)="toggleExpand(ev.id)">
                      <div class="hq-dueq-row__left">
                        <span class="mono text-caption text-muted hq-sfw-time">{{ ev.timeLabel }}</span>
                        <div class="min-w-0">
                          <div class="hq-dueq-row__title truncate">{{ ev.title }}</div>
                          @if (ev.subtitle) {<div class="hq-dueq-row__sub truncate">{{ ev.subtitle }}</div>}
                        </div>
                      </div>
                      <span class="text-muted" aria-hidden="true"><tutti-icon [name]="expandedId() === ev.id ? 'chevron-down' : 'chevron-right'" size="sm" /></span>
                    </button>
                    @if (expandedId() === ev.id) {
                      <div class="hq-dueq-detail stack stack--sm">
                        @if (ev.detail) {<p class="text-sm text-muted">{{ ev.detail }}</p>}
                        <div class="cluster cluster--end">
                          <button class="btn btn--ghost btn--sm hq-del-btn" type="button" (click)="store.deleteSharedWeekEvent(ev)">
                            <tutti-icon name="trash" size="sm" /><span>Remove</span>
                          </button>
                        </div>
                      </div>
                    }
                  </div>
                } @empty {
                  <div class="hq-dueq-detail text-sm text-muted">No events in this view yet.</div>
                }
              </tutti-disclosure-list>
            </div>
          } @else if (a.id === 'photography') {
            <div class="hq-stage-sm stack stack--lg">
              <div>
                <tutti-breadcrumb [crumbs]="[{ label: 'Life Stack', link: '/life-stack' }]" />
                <div class="hq-title-row hq-domain-title-row">
                  <span class="hq-domain-icon" aria-hidden="true"><tutti-icon [name]="iconFor(a.id)" size="sm" /></span>
                  <h1 class="hq-screen-title">{{ a.name }}</h1>
                </div>
              </div>
              <hq-photography-workspace />
            </div>
          } @else if (a.id === 'software-consulting') {
            <div class="hq-stage-sm stack stack--lg">
              <div>
                <tutti-breadcrumb [crumbs]="[{ label: 'Life Stack', link: '/life-stack' }]" />
                <div class="hq-title-row hq-domain-title-row">
                  <span class="hq-domain-icon" aria-hidden="true"><tutti-icon [name]="iconFor(a.id)" size="sm" /></span>
                  <h1 class="hq-screen-title">{{ a.name }}</h1>
                </div>
              </div>
              <hq-consulting-workspace />
            </div>
          } @else if (a.id === 'health') {
            <div class="hq-stage-sm stack stack--lg">
              <div>
                <tutti-breadcrumb [crumbs]="[{ label: 'Life Stack', link: '/life-stack' }]" />
                <div class="hq-title-row hq-domain-title-row">
                  <span class="hq-domain-icon" aria-hidden="true"><tutti-icon [name]="iconFor(a.id)" size="sm" /></span>
                  <h1 class="hq-screen-title">{{ a.name }}</h1>
                </div>
              </div>
              <hq-health-workspace />
            </div>
          } @else if (a.id === 'nutrition') {
            <div class="hq-stage-sm stack stack--lg">
              <div>
                <tutti-breadcrumb [crumbs]="[{ label: 'Life Stack', link: '/life-stack' }]" />
                <div class="hq-title-row hq-domain-title-row">
                  <span class="hq-domain-icon" aria-hidden="true"><tutti-icon [name]="iconFor(a.id)" size="sm" /></span>
                  <h1 class="hq-screen-title">{{ a.name }}</h1>
                </div>
              </div>
              <hq-nutrition-workspace />
            </div>
          } @else if (a.id === 'shopping') {
            <div class="hq-stage-sm stack stack--lg">
              <div>
                <tutti-breadcrumb [crumbs]="[{ label: 'Life Stack', link: '/life-stack' }]" />
                <div class="hq-title-row hq-domain-title-row">
                  <span class="hq-domain-icon" aria-hidden="true"><tutti-icon [name]="iconFor(a.id)" size="sm" /></span>
                  <h1 class="hq-screen-title">{{ a.name }}</h1>
                </div>
              </div>
              <hq-shopping-workspace />
            </div>
          } @else if (a.id === 'finance-and-saving') {
            <div class="hq-stage-sm stack stack--lg">
              <div>
                <tutti-breadcrumb [crumbs]="[{ label: 'Life Stack', link: '/life-stack' }]" />
                <div class="hq-title-row hq-domain-title-row">
                  <span class="hq-domain-icon" aria-hidden="true"><tutti-icon [name]="iconFor(a.id)" size="sm" /></span>
                  <h1 class="hq-screen-title">{{ a.name }}</h1>
                </div>
              </div>
              <hq-finance-workspace />
            </div>
          } @else {
            <div class="stack stack--lg">
              <div class="stack stack--xs hq-detail-head">
                <tutti-breadcrumb [crumbs]="[{ label: 'Life Stack', link: '/life-stack' }]" />
                <div class="hq-title-row">
                  <span class="hq-domain-icon" aria-hidden="true"><tutti-icon [name]="iconFor(a.id)" /></span>
                  <div class="min-w-0">
                    <h1>{{ a.name }}</h1>
                    <p class="text-sm text-muted">{{ a.tagline }}</p>
                  </div>
                </div>
              </div>

              <div class="hq-strip-2">
                <div class="hq-card stack stack--xs"><span class="text-caption text-muted">{{ a.highlightLabel }}</span><strong>{{ a.highlightValue }}</strong></div>
                <div class="hq-card stack stack--xs"><span class="text-caption text-muted">Next milestone</span><strong>{{ a.nextMilestone }}</strong></div>
              </div>

              <section class="hq-card stack" aria-label="Active priorities">
                <h2 class="hq-card__title">Active priorities</h2>
                <tutti-priority-list [items]="a.tasks" [inputId]="'area-task-' + a.id"
                                     [addLabel]="'Add an item to ' + a.name" [placeholder]="'Add an item to ' + a.name + '…'"
                                     (add)="store.addAreaTask(a, $event)" (toggle)="store.toggleAreaTask(a.id, $event)" />
              </section>
            </div>
          }
        } @else {
          <tutti-state-frame state="empty" icon="layers" heading="Domain not found" text="Choose one of the seven Life Stack domains." />
        }
      }
    }
  `,
  styles: `
    .hq-detail-head { align-items: flex-start; }
    .hq-detail-title { margin-top: var(--space-1); }
    .hq-domain-title-row { margin-top: var(--space-2); }
    .hq-sfw-time { width: 4.75rem; flex: none; }
    .hq-del-btn { color: var(--color-danger-fg); }
  `,
})
export class LifeAreaPage {
  readonly areaId = input.required<string>();
  protected readonly store = inject(WorkspaceStore);
  protected readonly memberLink = memberLink;
  protected readonly memberTone = memberTone;
  protected readonly formatBalanceCad = formatBalanceCad;
  protected readonly weekFilters = WEEK_FILTERS;

  protected readonly weekFilter = signal('all');
  protected readonly weekPage = signal(1);
  protected readonly expandedId = signal<string | null>(null);
  protected readonly addingEvent = signal(false);
  protected readonly evTime = signal('');
  protected readonly evTitle = signal('');
  protected readonly evSub = signal('');
  protected readonly evCat = signal<'lessons' | 'together'>('together');
  protected readonly evError = signal('');

  protected readonly area = computed(() => this.store.lifeAreas().find((a) => a.id === this.areaId()) ?? null);

  protected readonly filteredWeek = computed<SharedFamilyWeekEvent[]>(() => {
    const f = this.weekFilter();
    const all = this.store.sharedFamilyWeek();
    return f === 'all' ? all : all.filter((e) => e.category === f);
  });

  protected readonly pagedWeek = computed(() => {
    const start = (this.weekPage() - 1) * 5;
    return this.filteredWeek().slice(start, start + 5);
  });

  protected setWeekFilter(id: string): void {
    this.weekFilter.set(id);
    this.weekPage.set(1);
  }

  protected toggleExpand(id: string): void {
    this.expandedId.update((cur) => (cur === id ? null : id));
  }

  protected async submitEvent(event: Event): Promise<void> {
    event.preventDefault();
    const timeLabel = this.evTime().trim();
    const title = this.evTitle().trim();
    if (!timeLabel || !title) {
      this.evError.set('Enter both a time and an event title.');
      return;
    }
    const ok = await this.store.addSharedWeekEvent({
      timeLabel,
      title,
      subtitle: this.evSub().trim(),
      category: this.evCat(),
      detail: '',
    });
    if (ok) {
      this.evTime.set('');
      this.evTitle.set('');
      this.evSub.set('');
      this.evError.set('');
      this.addingEvent.set(false);
      this.weekPage.set(1);
    }
  }

  protected iconFor(id: string) {
    return LIFE_AREA_ICONS[id] ?? 'layers';
  }
}
