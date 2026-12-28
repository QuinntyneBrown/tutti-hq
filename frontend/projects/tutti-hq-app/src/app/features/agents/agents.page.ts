import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import {
  TuttiAgentAvatarComponent,
  TuttiBadgeComponent,
  TuttiFilterChipsComponent,
  TuttiIconComponent,
  TuttiStateFrameComponent,
  tuttiAgentStatus,
} from '@tutti/ui';
import { Agent } from '../../core/models';
import { fieldErrors, problemMessage } from '../../core/workspace-api';
import { WorkspaceStore } from '../../core/workspace-store';

const FILTER_DOMAINS = [
  'All',
  'All of HQ',
  'Software Consulting',
  'Photography',
  'Wife and Kids · Shopping',
  'Health · Nutrition',
  'Finance and Saving',
];

const CREATE_DOMAINS = [
  'Software Consulting',
  'Photography',
  'Wife and Kids · Shopping',
  'Health · Nutrition',
  'Finance and Saving',
];

/** Specialist agents directory with live domain filter pills and inline custom agent creation (L2-025, L2-026). */
@Component({
  selector: 'hq-agents-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TuttiAgentAvatarComponent, TuttiBadgeComponent, TuttiFilterChipsComponent, TuttiIconComponent, TuttiStateFrameComponent],
  template: `
    <div class="stack stack--lg">
      <div class="cluster cluster--between">
        <div>
          <h1>Agents</h1>
          <p class="text-sm text-muted hq-agents-sub">Specialized Tutti Bot agents trained for software consulting, photography, family logistics, health, nutrition, and finance.</p>
        </div>
        <button class="btn btn--primary" type="button" [attr.aria-expanded]="creating()" (click)="toggleCreate()">
          <tutti-icon name="plus" size="sm" /><span>New specialist agent</span>
        </button>
      </div>

      @if (creating()) {
        <form class="hq-card stack stack--md" novalidate (submit)="submitCreate($event)" (keydown.escape)="creating.set(false)" data-testid="new-agent-form">
          <div class="cluster cluster--between">
            <h2 class="hq-card__title">New specialist agent</h2>
            <button class="btn btn--ghost btn--icon" type="button" aria-label="Close" (click)="creating.set(false)"><tutti-icon name="x" size="sm" /></button>
          </div>
          @if (formError()) {
            <div class="alert alert--danger" role="alert">{{ formError() }}</div>
          }
          <div class="form-grid form-grid--2">
            <div class="field">
              <label class="field__label" for="agent-name">Agent name</label>
              <input class="input" id="agent-name" type="text" maxlength="80" placeholder="Theo"
                     [value]="name()" (input)="name.set($any($event.target).value); nameError.set(''); formError.set('')"
                     [attr.aria-invalid]="nameError() ? 'true' : null" [attr.aria-describedby]="nameError() ? 'agent-name-err' : null" />
              @if (nameError()) {<span class="field__error" id="agent-name-err">{{ nameError() }}</span>}
            </div>
            <div class="field">
              <label class="field__label" for="agent-specialty">Specialty</label>
              <input class="input" id="agent-specialty" type="text" maxlength="100" placeholder="Client Proposals"
                     [value]="specialty()" (input)="specialty.set($any($event.target).value); specialtyError.set(''); formError.set('')"
                     [attr.aria-invalid]="specialtyError() ? 'true' : null" [attr.aria-describedby]="specialtyError() ? 'agent-specialty-err' : null" />
              @if (specialtyError()) {<span class="field__error" id="agent-specialty-err">{{ specialtyError() }}</span>}
            </div>
          </div>
          <div class="field">
            <label class="field__label" for="agent-domain">Domain</label>
            <select class="select" id="agent-domain" [value]="domain()" (change)="domain.set($any($event.target).value)">
              @for (d of createDomains; track d) {<option [value]="d">{{ d }}</option>}
            </select>
          </div>
          <div class="cluster cluster--end">
            <button class="btn" type="button" (click)="creating.set(false)">Cancel</button>
            <button class="btn btn--primary" type="submit" [disabled]="submitting()">Add to roster</button>
          </div>
        </form>
      }

      <tutti-filter-chips label="Filter by domain" [options]="filterOptions" [selectedId]="selectedDomain()" (select)="selectedDomain.set($event)" />

      @switch (store.status()) {
        @case ('loading') {
          <tutti-state-frame state="loading" loadingLabel="Loading agents" [rows]="4" />
        }
        @case ('error') {
          <tutti-state-frame state="error" heading="Could not load agents" [text]="store.loadError()" actionLabel="Try again" (action)="store.load()" />
        }
        @default {
          @if (filtered().length === 0) {
            <tutti-state-frame state="empty" icon="bot" heading="No matching agents"
                               [text]="'No agents are assigned to ' + selectedDomain() + '.'"
                               actionLabel="Show all agents" (action)="selectedDomain.set('All')" />
          } @else {
            <div class="hq-cards-3" data-testid="agents-grid">
              @for (ag of filtered(); track ag.id) {
                <article class="hq-domain-card" [attr.data-agent]="ag.id" data-testid="agent-card">
                  <div class="stack stack--md">
                    <div class="hq-agent-head">
                      <div class="hq-agent-head__id">
                        <tutti-agent-avatar [agentId]="ag.id" [initials]="ag.initials" [tint]="ag.tint" />
                        <div class="min-w-0">
                          <h2 class="hq-card__title truncate">{{ ag.name }}</h2>
                          <div class="text-caption truncate">{{ ag.specialty }}</div>
                        </div>
                      </div>
                      <tutti-badge [tone]="statusOf(ag.status).tone">{{ statusOf(ag.status).label }}</tutti-badge>
                    </div>
                    <p class="text-sm text-muted">{{ ag.bio }}</p>
                    <div class="cluster">
                      @for (cap of ag.capabilities; track cap) {<span class="tag">{{ cap }}</span>}
                    </div>
                  </div>
                  <div class="cluster cluster--between hq-agent-foot">
                    <span class="text-caption text-muted">{{ ag.domain }}</span>
                    <button class="btn btn--ink btn--sm" type="button" [attr.aria-label]="'Chat with ' + ag.name" (click)="store.openChatWith(ag.id)">
                      <tutti-icon name="chat" size="sm" /><span>Chat</span>
                    </button>
                  </div>
                </article>
              }
            </div>
          }
        }
      }
    </div>
  `,
  styles: `
    .hq-agents-sub { margin-top: var(--space-1); }
    .hq-agent-foot { padding-top: var(--space-3); border-top: var(--border-width-hairline) solid var(--color-border-default); }
  `,
})
export class AgentsPage {
  protected readonly store = inject(WorkspaceStore);
  protected readonly statusOf = tuttiAgentStatus;
  protected readonly createDomains = CREATE_DOMAINS;
  protected readonly filterOptions = FILTER_DOMAINS.map((d) => ({ id: d, label: d }));

  protected readonly selectedDomain = signal('All');
  protected readonly creating = signal(false);
  protected readonly name = signal('');
  protected readonly specialty = signal('');
  protected readonly domain = signal(CREATE_DOMAINS[0]);
  protected readonly nameError = signal('');
  protected readonly specialtyError = signal('');
  protected readonly formError = signal('');
  protected readonly submitting = signal(false);

  protected readonly filtered = computed<Agent[]>(() => {
    const sel = this.selectedDomain();
    const all = this.store.agents();
    if (sel === 'All') return all;
    return all.filter((a) => a.domain === sel);
  });

  protected toggleCreate(): void {
    this.creating.update((v) => !v);
    this.nameError.set('');
    this.specialtyError.set('');
    this.formError.set('');
  }

  protected async submitCreate(event: Event): Promise<void> {
    event.preventDefault();
    const n = this.name().trim();
    const s = this.specialty().trim();
    let bad = false;
    if (!n) {
      this.nameError.set('Enter an agent name.');
      bad = true;
    } else if (n.length > 40) {
      this.nameError.set('Keep the name to 40 characters or fewer.');
      bad = true;
    }
    if (!s) {
      this.specialtyError.set('Enter a specialty.');
      bad = true;
    } else if (s.length > 60) {
      this.specialtyError.set('Keep the specialty to 60 characters or fewer.');
      bad = true;
    }
    if (bad) {
      this.formError.set('Enter a valid agent name and specialty before adding to your roster.');
      return;
    }

    this.submitting.set(true);
    try {
      await this.store.createAgent({ name: n, specialty: s, domain: this.domain() });
      this.name.set('');
      this.specialty.set('');
      this.creating.set(false);
      this.formError.set('');
    } catch (err) {
      const fe = fieldErrors(err);
      if (fe['name']) this.nameError.set(fe['name']);
      if (fe['specialty']) this.specialtyError.set(fe['specialty']);
      this.formError.set(problemMessage(err, 'Could not add agent.'));
    } finally {
      this.submitting.set(false);
    }
  }
}
