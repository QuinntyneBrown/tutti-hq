import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  TuttiAgentAvatarComponent,
  TuttiBreadcrumbComponent,
  TuttiIconComponent,
  TuttiMemberAvatarComponent,
  TuttiPriorityListComponent,
  TuttiStateFrameComponent,
} from '@tutti/ui';
import { LIFE_AREA_ICONS, memberLink, memberTone } from '../../core/nav';
import { Task } from '../../core/models';
import { WorkspaceStore } from '../../core/workspace-store';

/** Life Stack domain detail workspace with interactive priorities and scoped agent prompts (L2-019, L2-020). */
@Component({
  selector: 'hq-life-area-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    TuttiBreadcrumbComponent,
    TuttiIconComponent,
    TuttiAgentAvatarComponent,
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
            <div class="cluster cluster--between hq-detail-head">
              <div class="stack stack--xs">
                <tutti-breadcrumb [crumbs]="[{ label: 'Life Stack', link: '/life-stack' }]" />
                <div class="hq-title-row">
                  <span class="hq-domain-icon" aria-hidden="true"><tutti-icon [name]="iconFor(a.id)" /></span>
                  <div class="min-w-0">
                    <h1>{{ a.name }}</h1>
                    <p class="text-sm text-muted">{{ a.tagline }}</p>
                  </div>
                </div>
              </div>
              <button class="btn btn--primary" type="button" (click)="store.openChatWith(a.agentId, undefined, a.id)">
                <tutti-icon name="chat" size="sm" /><span>Chat with {{ agent()?.name ?? a.agentId }}</span>
              </button>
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
                      <span class="truncate"><strong>{{ m.highlightValue }}</strong></span>
                      <span class="mono text-muted" data-testid="member-open-count">{{ openCount(m.tasks) }} open</span>
                    </div>
                  </a>
                }
              </div>
            }

            <div class="hq-strip-3">
              <div class="hq-card stack stack--xs"><span class="text-caption text-muted">{{ a.highlightLabel }}</span><strong>{{ a.highlightValue }}</strong></div>
              <div class="hq-card stack stack--xs"><span class="text-caption text-muted">Next milestone</span><strong>{{ a.nextMilestone }}</strong></div>
              <div class="hq-card stack stack--xs">
                <span class="text-caption text-muted">Dedicated agent</span>
                <div class="hq-agent-inline">
                  @if (agent(); as ag) {
                    <tutti-agent-avatar [agentId]="ag.id" [initials]="ag.initials" [tint]="ag.tint" size="sm" />
                    <strong>{{ ag.name }}</strong>
                    <span class="text-caption text-muted truncate">· {{ ag.specialty }}</span>
                  }
                </div>
              </div>
            </div>

            <div class="hq-split-15">
              <section class="hq-card stack" aria-label="Active priorities">
                <h2 class="hq-card__title">Active priorities</h2>
                <tutti-priority-list [items]="a.tasks" [inputId]="'area-task-' + a.id"
                                     [addLabel]="'Add an item to ' + a.name" [placeholder]="'Add an item to ' + a.name + '…'"
                                     (add)="store.addAreaTask(a, $event)" (toggle)="store.toggleAreaTask(a.id, $event)" />
              </section>
              <section class="hq-card stack" [attr.aria-label]="'Ask ' + (agent()?.name ?? 'agent')">
                <h2 class="hq-card__title">Ask {{ agent()?.name ?? a.agentId }}</h2>
                <div class="stack stack--sm">
                  @for (p of a.quickPrompts; track p) {
                    <button class="hq-pulse-tile hq-prompt-btn" type="button" (click)="store.openChatWith(a.agentId, p, a.id)">{{ p }}</button>
                  }
                </div>
              </section>
            </div>
          </div>
        } @else {
          <tutti-state-frame state="empty" icon="layers" heading="Domain not found" text="Choose one of the seven Life Stack domains." />
        }
      }
    }
  `,
  styles: `
    .hq-detail-head { align-items: flex-end; }
    .hq-prompt-btn { text-align: left; font: inherit; cursor: pointer; width: 100%; }
  `,
})
export class LifeAreaPage {
  readonly areaId = input.required<string>();
  protected readonly store = inject(WorkspaceStore);
  protected readonly memberLink = memberLink;
  protected readonly memberTone = memberTone;

  protected readonly area = computed(() => this.store.lifeAreas().find((a) => a.id === this.areaId()) ?? null);
  protected readonly agent = computed(() => this.store.agent(this.area()?.agentId));

  protected iconFor(id: string) {
    return LIFE_AREA_ICONS[id] ?? 'layers';
  }

  protected openCount(tasks: Task[]): number {
    return tasks.filter((t) => !t.done).length;
  }
}
