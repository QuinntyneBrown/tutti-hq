import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  TuttiBreadcrumbComponent,
  TuttiIconComponent,
  TuttiMemberAvatarComponent,
  TuttiPriorityListComponent,
  TuttiStateFrameComponent,
} from '@tutti/ui';
import { LIFE_AREA_ICONS, memberLink, memberTone } from '../../core/nav';
import { Task, formatBalanceCad } from '../../core/models';
import { WorkspaceStore } from '../../core/workspace-store';

/** Life Stack domain detail workspace with interactive priorities (L2-019, L2-020). */
@Component({
  selector: 'hq-life-area-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    TuttiBreadcrumbComponent,
    TuttiIconComponent,
    TuttiMemberAvatarComponent,
    TuttiPriorityListComponent,
    TuttiStateFrameComponent,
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

            @if (a.id === 'wife-and-kids') {
              <div class="hq-strip-3" data-testid="family-member-cards">
                @for (m of store.familyMembers(); track m.id) {
                  <a class="hq-member-card" [routerLink]="memberLink(m.id)" [attr.data-member]="m.id">
                    <div class="hq-member-card__head">
                      <div class="hq-member-card__id">
                        <tutti-member-avatar [tone]="memberTone(m.id)" [initials]="m.initials" />
                        <div class="min-w-0">
                          <div class="hq-card__title truncate">{{ m.name }}</div>
                          <div class="text-caption truncate">{{ m.roleLabel }}</div>
                        </div>
                      </div>
                      <tutti-icon name="chevron-right" size="sm" />
                    </div>
                    <div class="hq-member-card__foot">
                      @if (m.id === 'vanessa-brown') {
                        <span class="text-muted">Balance</span>
                        <span class="mono" data-testid="vanessa-balance"><strong>{{ formatBalanceCad(store.vanessaDueToQBalance()) }}</strong></span>
                      } @else {
                        <span class="truncate"><strong>{{ m.highlightValue }}</strong></span>
                        <span class="mono text-muted" data-testid="member-open-count">{{ openCount(m.tasks) }} open</span>
                      }
                    </div>
                  </a>
                }
              </div>
            }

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
        } @else {
          <tutti-state-frame state="empty" icon="layers" heading="Domain not found" text="Choose one of the seven Life Stack domains." />
        }
      }
    }
  `,
  styles: `
    .hq-detail-head { align-items: flex-start; }
  `,
})
export class LifeAreaPage {
  readonly areaId = input.required<string>();
  protected readonly store = inject(WorkspaceStore);
  protected readonly memberLink = memberLink;
  protected readonly memberTone = memberTone;
  protected readonly formatBalanceCad = formatBalanceCad;

  protected readonly area = computed(() => this.store.lifeAreas().find((a) => a.id === this.areaId()) ?? null);

  protected iconFor(id: string) {
    return LIFE_AREA_ICONS[id] ?? 'layers';
  }

  protected openCount(tasks: Task[]): number {
    return tasks.filter((t) => !t.done).length;
  }
}
