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
import { memberTone } from '../../core/nav';
import { WorkspaceStore } from '../../core/workspace-store';

/** Individual family member workspace under Wife and Kids (L2-021). */
@Component({
  selector: 'hq-family-member-page',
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
        <tutti-state-frame state="loading" loadingLabel="Loading family workspace" [rows]="3" />
      }
      @case ('error') {
        <tutti-state-frame state="error" heading="Could not load family workspace" [text]="store.loadError()" actionLabel="Try again" (action)="store.load()" />
      }
      @default {
        @if (member(); as m) {
          <div class="stack stack--lg">
            <div class="cluster cluster--between hq-detail-head">
              <div class="stack stack--xs">
                <tutti-breadcrumb [crumbs]="[{ label: 'Life Stack', link: '/life-stack' }, { label: 'Wife and Kids', link: '/life-stack/wife-and-kids' }]" />
                <div class="hq-title-row">
                  <tutti-member-avatar [tone]="memberTone(m.id)" [initials]="m.initials" [large]="true" />
                  <div class="min-w-0">
                    <h1>{{ m.name }}</h1>
                    <p class="text-sm text-muted">{{ m.roleLabel }}</p>
                  </div>
                </div>
              </div>
              <button class="btn btn--primary" type="button" (click)="store.openChatWith(m.agentId, undefined, 'wife-and-kids')">
                <tutti-icon name="chat" size="sm" /><span>Chat with {{ agent()?.name ?? m.agentId }}</span>
              </button>
            </div>

            <div class="hq-strip-3">
              <div class="hq-card stack stack--xs"><span class="text-caption text-muted">{{ m.highlightLabel }}</span><strong>{{ m.highlightValue }}</strong></div>
              <div class="hq-card stack stack--xs"><span class="text-caption text-muted">Next milestone</span><strong>{{ m.nextMilestone }}</strong></div>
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
                <tutti-priority-list [items]="m.tasks" [inputId]="'member-task-' + m.id"
                                     [addLabel]="'Add an item for ' + firstName(m.name)" [placeholder]="'Add an item for ' + firstName(m.name) + '…'"
                                     (add)="store.addMemberTask(m, $event)" (toggle)="store.toggleMemberTask(m.id, $event)" />
              </section>
              <section class="hq-card stack" [attr.aria-label]="'Ask ' + (agent()?.name ?? 'agent')">
                <h2 class="hq-card__title">Ask {{ agent()?.name ?? m.agentId }}</h2>
                <div class="stack stack--sm">
                  @for (p of m.quickPrompts; track p) {
                    <button class="hq-pulse-tile hq-prompt-btn" type="button" (click)="store.openChatWith(m.agentId, p, 'wife-and-kids')">{{ p }}</button>
                  }
                </div>
              </section>
            </div>
          </div>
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
    .hq-detail-head { align-items: flex-end; }
    .hq-prompt-btn { text-align: left; font: inherit; cursor: pointer; width: 100%; }
  `,
})
export class FamilyMemberPage {
  readonly memberId = input.required<string>();
  protected readonly store = inject(WorkspaceStore);
  protected readonly memberTone = memberTone;

  protected readonly member = computed(() => this.store.familyMembers().find((m) => m.id === this.memberId()) ?? null);
  protected readonly agent = computed(() => this.store.agent(this.member()?.agentId));

  protected firstName(full: string): string {
    return full.split(' ')[0];
  }
}
