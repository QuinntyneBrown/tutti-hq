import { ChangeDetectionStrategy, Component, computed, inject, input, output, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TuttiAgentAvatarComponent, TuttiBadgeComponent, TuttiIconComponent } from '@tutti/ui';
import { Card } from '../../core/models';
import { MORNING_BRIEFING, WorkspaceStore } from '../../core/workspace-store';

/** Ask Tutti Bot quick-chat card (L2-015). */
@Component({
  selector: 'hq-quick-chat-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TuttiIconComponent],
  template: `
    <form class="form-row" (submit)="submit($event)">
      <label class="visually-hidden" [for]="'quick-' + cardId()">Ask Tutti Bot</label>
      <input class="input" [id]="'quick-' + cardId()" type="text" placeholder="Ask Tutti Bot…" maxlength="32000"
             [value]="prompt()" (input)="prompt.set($any($event.target).value)" />
      <button class="btn btn--primary" type="submit"><tutti-icon name="send" size="sm" /><span>Chat</span></button>
    </form>
  `,
})
export class QuickChatCardComponent {
  readonly cardId = input.required<string>();
  private readonly store = inject(WorkspaceStore);
  protected readonly prompt = signal('');

  protected submit(event: Event): void {
    event.preventDefault();
    const text = this.prompt().trim() || MORNING_BRIEFING;
    this.prompt.set('');
    void this.store.openChatWith('tutti-bot', text);
  }
}

/** Meetings card: live room Join + upcoming Brief (L2-016). */
@Component({
  selector: 'hq-meetings-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TuttiIconComponent],
  template: `
    <div class="stack stack--md">
      @for (m of store.meetings(); track m.id) {
        <div class="hq-meeting" [class.hq-meeting--live]="m.live">
          <div>
            <div class="hq-meeting__meta">
              @if (m.live) {<span class="dot"></span>} @else {<tutti-icon name="clock" size="sm" />}
              <span>{{ m.time }} · {{ m.participants.join(', ') }}</span>
            </div>
            <div class="hq-meeting__title">{{ m.title }}</div>
          </div>
          @if (m.live) {
            <button class="btn btn--primary btn--sm" type="button" (click)="join(m.leadAgentId, m.joinPrompt || 'Joining ' + m.title)">
              <tutti-icon name="video" /><span>Join</span>
            </button>
          } @else {
            <button class="btn btn--sm" type="button" [attr.aria-label]="'Brief ' + m.title" (click)="store.briefMeeting(m)">Brief</button>
          }
        </div>
      }
    </div>
  `,
})
export class MeetingsCardComponent {
  protected readonly store = inject(WorkspaceStore);
  protected join(agentId: string, prompt: string): void {
    void this.store.openChatWith(agentId, prompt);
  }
}

/** Needs your sign-off: Approve / Hold with All clear empty state (L2-016). */
@Component({
  selector: 'hq-approvals-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TuttiIconComponent],
  template: `
    <div class="stack stack--md">
      @for (a of store.approvals(); track a.id) {
        <div class="hq-approval">
          <div class="hq-approval__meta"><strong>{{ a.agentName }}</strong><span class="mono text-muted">{{ a.meta }}</span></div>
          <div class="hq-approval__title">{{ a.title }}</div>
          <p class="hq-approval__detail">{{ a.detail }}</p>
          <div class="hq-approval__actions">
            <button class="btn btn--ink btn--sm" type="button" [attr.aria-label]="'Approve ' + a.title" (click)="store.decide(a, 'approve')">
              <tutti-icon name="check" size="sm" /><span>Approve</span>
            </button>
            <button class="btn btn--sm" type="button" [attr.aria-label]="'Hold ' + a.title" (click)="store.decide(a, 'hold')">Hold</button>
          </div>
        </div>
      } @empty {
        <div class="hq-all-clear" data-testid="all-clear"><tutti-icon name="check-circle" size="sm" /><span>All clear</span></div>
      }
    </div>
  `,
  styles: `
    .hq-all-clear { display: flex; align-items: center; gap: var(--space-2); padding: var(--space-3) var(--space-4); border-radius: var(--radius-lg);
      background: var(--color-bg-subtle); color: var(--color-fg-muted); font: var(--text-caption); }
    .hq-all-clear tutti-icon, .hq-all-clear :first-child { color: var(--color-success-fg); }
  `,
})
export class ApprovalsCardComponent {
  protected readonly store = inject(WorkspaceStore);
}

/** Scheduled work: Run (Forest Running) and Pause/Resume (L2-017). */
@Component({
  selector: 'hq-scheduled-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TuttiBadgeComponent, TuttiIconComponent],
  template: `
    <div class="hq-sched-list">
      @for (j of store.jobs(); track j.id) {
        <div class="hq-sched-row" [attr.data-paused]="j.paused">
          <div class="min-w-0">
            <div class="hq-sched-row__title truncate" [class.hq-paused]="j.paused">{{ j.title }}</div>
            <div class="hq-sched-row__meta">
              <span>{{ j.agentName }}</span><span class="mono">{{ j.cadence }}</span>
              @if (j.running) {
                <tutti-badge tone="success"><span class="hq-running" role="status">Running</span></tutti-badge>
              }
            </div>
          </div>
          <div class="cluster">
            <button class="btn btn--sm" type="button" [attr.aria-label]="'Run ' + j.title" (click)="store.runJob(j)">Run</button>
            <button class="btn btn--icon" type="button" [attr.aria-label]="j.paused ? 'Resume' : 'Pause'" [attr.title]="(j.paused ? 'Resume ' : 'Pause ') + j.title"
                    (click)="store.toggleJobPause(j)">
              <tutti-icon [name]="j.paused ? 'play' : 'pause'" size="sm" />
            </button>
          </div>
        </div>
      }
    </div>
  `,
  styles: `
    .hq-paused { text-decoration: line-through; opacity: 0.6; }
    .hq-running { color: var(--color-success-fg); font-weight: var(--font-weight-medium); }
    .hq-sched-row__meta { align-items: center; flex-wrap: wrap; }
  `,
})
export class ScheduledCardComponent {
  protected readonly store = inject(WorkspaceStore);
}

/** Life Stack pulse tiles navigate to the domain (L2-017). */
@Component({
  selector: 'hq-life-pulse-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="hq-pulse-grid">
      @for (a of areas(); track a.id) {
        <button class="hq-pulse-tile" type="button" (click)="open(a.id)">
          <div class="hq-pulse-tile__name">{{ a.name }}</div>
          <div class="hq-pulse-tile__val truncate">{{ store.domainKpi(a.id).metric || a.highlightValue }}</div>
        </button>
      }
    </div>
  `,
  styles: `.hq-pulse-tile { text-align: left; font: inherit; cursor: pointer; width: 100%; }`,
})
export class LifePulseCardComponent {
  protected readonly store = inject(WorkspaceStore);
  private readonly router = inject(Router);
  protected readonly areas = computed(() => this.store.lifeAreas().slice(0, 6));
  protected open(id: string): void {
    void this.router.navigate(['/life-stack', id]);
  }
}

/** Agents tiles open a direct chat (L2-017). */
@Component({
  selector: 'hq-agents-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TuttiAgentAvatarComponent],
  template: `
    <div class="hq-agent-tiles">
      @for (a of agents(); track a.id) {
        <button class="hq-pulse-tile hq-agent-tile" type="button" [attr.aria-label]="'Chat with ' + a.name" (click)="store.openChatWith(a.id)">
          <tutti-agent-avatar [agentId]="a.id" [initials]="a.initials" [tint]="a.tint" />
          <span class="min-w-0"><span class="hq-pulse-tile__name truncate">{{ a.name }}</span><span class="hq-pulse-tile__val truncate">{{ a.specialty }}</span></span>
        </button>
      }
    </div>
  `,
  styles: `
    .hq-agent-tiles { display: grid; gap: var(--space-3); grid-template-columns: minmax(0, 1fr); }
    @media (min-width: 36rem) { .hq-agent-tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    @media (min-width: 75rem) { .hq-agent-tiles { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
    .hq-agent-tile { display: flex; align-items: center; gap: var(--space-3); text-align: left; font: inherit; cursor: pointer; width: 100%; }
    .hq-agent-tile span span { display: block; }
  `,
})
export class AgentsCardComponent {
  protected readonly store = inject(WorkspaceStore);
  protected readonly agents = computed(() => this.store.agents().slice(0, 4));
}

/** Telemetry metrics in monospace tabular numerals (L2-017). */
@Component({
  selector: 'hq-metrics-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <dl class="hq-metrics">
      @for (m of store.telemetry(); track m.label) {
        <div class="hq-metric"><dt>{{ m.label }}</dt><dd class="mono" data-testid="metric-value">{{ m.value }}</dd></div>
      }
    </dl>
  `,
  styles: `
    .hq-metrics { display: grid; gap: var(--space-3); grid-template-columns: minmax(0, 1fr); margin: 0; }
    @media (min-width: 36rem) { .hq-metrics { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
    .hq-metric { padding: var(--space-4); border-radius: var(--radius-lg); background: var(--color-bg-subtle); }
    dt { font: var(--text-caption); color: var(--color-fg-muted); }
    dd { margin: var(--space-1) 0 0; font-size: var(--font-size-xl); font-weight: var(--font-weight-semibold); font-variant-numeric: tabular-nums; }
  `,
})
export class MetricsCardComponent {
  protected readonly store = inject(WorkspaceStore);
}

/** Freeform note card, editable in Edit mode (L2-013, L2-017). */
@Component({
  selector: 'hq-note-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (editing()) {
      <label class="visually-hidden" [for]="'note-' + card().id">Note</label>
      <textarea class="textarea" [id]="'note-' + card().id" rows="4" maxlength="4000" [value]="card().noteBody ?? ''"
                (input)="bodyInput.emit($any($event.target).value)" (blur)="bodyCommit.emit()"></textarea>
    } @else {
      <div class="hq-note">{{ card().noteBody }}</div>
    }
  `,
  styles: `
    .hq-note { padding: var(--space-4); border-radius: var(--radius-lg); background: var(--color-bg-subtle); font: var(--text-body-sm, var(--text-caption)); line-height: 1.6; white-space: pre-wrap; min-height: 3rem; }
    .textarea { width: 100%; }
  `,
})
export class NoteCardComponent {
  readonly card = input.required<Card>();
  readonly editing = input(false);
  readonly bodyInput = output<string>();
  readonly bodyCommit = output<void>();
}
