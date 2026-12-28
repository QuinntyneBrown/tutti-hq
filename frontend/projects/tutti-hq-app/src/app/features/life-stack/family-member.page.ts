import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  TuttiBreadcrumbComponent,
  TuttiMemberAvatarComponent,
  TuttiPriorityListComponent,
  TuttiStateFrameComponent,
} from '@tutti/ui';
import { memberTone } from '../../core/nav';
import { WorkspaceStore } from '../../core/workspace-store';
import { DueQLedgerComponent } from './dueq-ledger/dueq-ledger.component';
import { OggioOutingsComponent } from './oggio-outings/oggio-outings.component';

/** Individual family member workspace under Wife and Kids (L2-021, L2-044, L2-045). */
@Component({
  selector: 'hq-family-member-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    TuttiBreadcrumbComponent,
    TuttiMemberAvatarComponent,
    TuttiPriorityListComponent,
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
            <div class="stack stack--lg">
              <div class="stack stack--xs hq-detail-head">
                <tutti-breadcrumb [crumbs]="[{ label: 'Life Stack', link: '/life-stack' }, { label: 'Wife and Kids', link: '/life-stack/wife-and-kids' }]" />
                <div class="hq-title-row">
                  <tutti-member-avatar [tone]="memberTone(m.id)" [initials]="m.initials" [large]="true" />
                  <div class="min-w-0">
                    <h1>{{ m.name }}</h1>
                    <p class="text-sm text-muted">{{ m.roleLabel }}</p>
                  </div>
                </div>
              </div>

              <div class="hq-strip-2">
                <div class="hq-card stack stack--xs"><span class="text-caption text-muted">{{ m.highlightLabel }}</span><strong>{{ m.highlightValue }}</strong></div>
                <div class="hq-card stack stack--xs"><span class="text-caption text-muted">Next milestone</span><strong>{{ m.nextMilestone }}</strong></div>
              </div>

              <section class="hq-card stack" aria-label="Active priorities">
                <h2 class="hq-card__title">Active priorities</h2>
                <tutti-priority-list [items]="m.tasks" [inputId]="'member-task-' + m.id"
                                     [addLabel]="'Add an item for ' + firstName(m.name)" [placeholder]="'Add an item for ' + firstName(m.name) + '…'"
                                     (add)="store.addMemberTask(m, $event)" (toggle)="store.toggleMemberTask(m.id, $event)" />
              </section>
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
    .hq-detail-head { align-items: flex-start; }
  `,
})
export class FamilyMemberPage {
  readonly memberId = input.required<string>();
  protected readonly store = inject(WorkspaceStore);
  protected readonly memberTone = memberTone;

  protected readonly member = computed(() => this.store.familyMembers().find((m) => m.id === this.memberId()) ?? null);

  protected firstName(full: string): string {
    return full.split(' ')[0];
  }
}
