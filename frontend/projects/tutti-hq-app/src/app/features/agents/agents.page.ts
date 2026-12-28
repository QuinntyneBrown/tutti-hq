import { ChangeDetectionStrategy, Component, computed, inject, signal, viewChild } from '@angular/core';
import {
  TuttiAgentAvatarComponent,
  TuttiConfirmDialogComponent,
  TuttiDialogComponent,
  TuttiDisclosureFilterOption,
  TuttiDisclosureListComponent,
  TuttiIconComponent,
  TuttiStateFrameComponent,
} from '@tutti/ui';
import { Agent } from '../../core/models';
import { fieldErrors, problemMessage } from '../../core/workspace-api';
import { WorkspaceStore } from '../../core/workspace-store';

const FILTER_OPTIONS: TuttiDisclosureFilterOption[] = [
  { id: 'All', label: 'All' },
  { id: 'Software Consulting', label: 'Software Consulting' },
  { id: 'Photography', label: 'Photography' },
  { id: 'Wife and Kids · Shopping', label: 'Wife and Kids · Shopping' },
  { id: 'Health · Nutrition', label: 'Health · Nutrition' },
  { id: 'Finance and Saving', label: 'Finance and Saving' },
];

const CREATE_DOMAINS = [
  'Software Consulting',
  'Photography',
  'Wife and Kids · Shopping',
  'Health · Nutrition',
  'Finance and Saving',
];

/** Specialist agents paginated hairline roster, modal creation, and custom delete (L2-025, L2-026, L2-049). */
@Component({
  selector: 'hq-agents-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    TuttiAgentAvatarComponent,
    TuttiConfirmDialogComponent,
    TuttiDialogComponent,
    TuttiDisclosureListComponent,
    TuttiIconComponent,
    TuttiStateFrameComponent,
  ],
  template: `
    <div class="hq-stage-sm stack stack--lg">
      <div class="hq-screen-bar">
        <h1 class="hq-screen-title">Agents</h1>
        <button class="hq-dueq-btn hq-dueq-btn--signal" type="button" (click)="openCreate()" data-testid="new-agent-btn">
          <tutti-icon name="plus" size="sm" /><span>New agent</span>
        </button>
      </div>

      @switch (store.status()) {
        @case ('loading') {
          <tutti-state-frame state="loading" loadingLabel="Loading agents" [rows]="4" />
        }
        @case ('error') {
          <tutti-state-frame state="error" heading="Could not load agents" [text]="store.loadError()" actionLabel="Try again" (action)="store.load()" />
        }
        @default {
          <tutti-disclosure-list
            ariaLabel="Specialist agent roster"
            filterLabel="Filter agents by domain"
            [filters]="filterOptions"
            [selectedFilter]="selectedDomain()"
            [totalItems]="filtered().length"
            [page]="page()"
            [pageSize]="5"
            (filterChange)="setDomain($event)"
            (pageChange)="page.set($event)"
          >
            @for (ag of paged(); track ag.id) {
              <div class="hq-dueq-item" [attr.data-agent]="ag.id" data-testid="agent-row">
                <div class="hq-agent-row-v2">
                  <button
                    class="hq-agent-row-v2__main"
                    type="button"
                    [attr.aria-expanded]="expandedId() === ag.id"
                    (click)="toggleExpand(ag.id)"
                  >
                    <tutti-agent-avatar [agentId]="ag.id" [initials]="ag.initials" [tint]="ag.tint" />
                    <div class="min-w-0">
                      <div class="hq-dueq-row__title-line">
                        <span class="hq-dueq-row__title truncate">{{ ag.name }}</span>
                        <span [class]="statusDotClass(ag.status)" [attr.title]="statusLabel(ag.status)" aria-hidden="true"></span>
                      </div>
                      <div class="hq-dueq-row__sub truncate">{{ ag.specialty }} · {{ ag.activity }}</div>
                    </div>
                  </button>
                  <div class="cluster">
                    <button
                      class="btn btn--sm"
                      type="button"
                      [attr.aria-label]="'Chat with ' + ag.name"
                      (click)="store.openChatWith(ag.id)"
                    >
                      <tutti-icon name="chat" size="sm" /><span>Chat</span>
                    </button>
                    <span class="text-muted" aria-hidden="true">
                      <tutti-icon [name]="expandedId() === ag.id ? 'chevron-down' : 'chevron-right'" size="sm" />
                    </span>
                  </div>
                </div>
                @if (expandedId() === ag.id) {
                  <div class="hq-dueq-detail stack stack--sm" data-testid="agent-detail">
                    <p class="text-sm text-muted">{{ ag.bio }}</p>
                    <div class="cluster cluster--between">
                      <div class="cluster">
                        <span class="mono text-caption text-muted">{{ ag.domain }}:</span>
                        @for (cap of ag.capabilities; track cap) {
                          <span class="hq-cap-pill">{{ cap }}</span>
                        }
                      </div>
                      @if (ag.custom) {
                        <button
                          class="btn btn--ghost btn--sm hq-del-btn"
                          type="button"
                          [attr.aria-label]="'Delete ' + ag.name"
                          (click)="requestDelete(ag)"
                          data-testid="delete-agent-btn"
                        >
                          <tutti-icon name="trash" size="sm" /><span>Delete</span>
                        </button>
                      }
                    </div>
                  </div>
                }
              </div>
            } @empty {
              <div class="hq-agents-empty">
                <tutti-state-frame
                  state="no-results"
                  heading="No matching agents"
                  [text]="'No agents are assigned to ' + selectedDomain() + '.'"
                  actionLabel="Show all agents"
                  (action)="setDomain('All')"
                />
              </div>
            }
          </tutti-disclosure-list>
        }
      }
    </div>

    <tutti-dialog #createDialog heading="New specialist agent" size="sm" [(open)]="createOpen">
      <form id="new-agent-form" class="stack stack--md" novalidate (submit)="submitCreate($event)" data-testid="new-agent-form">
        @if (formError()) {
          <div class="alert alert--danger" role="alert">{{ formError() }}</div>
        }
        <div class="field">
          <label class="field__label" for="agent-name">Agent name</label>
          <input
            class="input"
            id="agent-name"
            type="text"
            maxlength="80"
            placeholder="Theo"
            data-autofocus
            [value]="name()"
            (input)="name.set($any($event.target).value); nameError.set(''); formError.set('')"
            [attr.aria-invalid]="nameError() ? 'true' : null"
            [attr.aria-describedby]="nameError() ? 'agent-name-err' : null"
          />
          @if (nameError()) {<span class="field__error" id="agent-name-err">{{ nameError() }}</span>}
        </div>
        <div class="field">
          <label class="field__label" for="agent-specialty">Specialty</label>
          <input
            class="input"
            id="agent-specialty"
            type="text"
            maxlength="100"
            placeholder="Client Proposals"
            [value]="specialty()"
            (input)="specialty.set($any($event.target).value); specialtyError.set(''); formError.set('')"
            [attr.aria-invalid]="specialtyError() ? 'true' : null"
            [attr.aria-describedby]="specialtyError() ? 'agent-specialty-err' : null"
          />
          @if (specialtyError()) {<span class="field__error" id="agent-specialty-err">{{ specialtyError() }}</span>}
        </div>
        <div class="field">
          <label class="field__label" for="agent-domain">Domain</label>
          <select class="select" id="agent-domain" [value]="domain()" (change)="domain.set($any($event.target).value)">
            @for (d of createDomains; track d) {<option [value]="d">{{ d }}</option>}
          </select>
        </div>
      </form>
      <div dialogFooter class="dialog__footer">
        <button class="btn" type="button" (click)="closeCreate()">Cancel</button>
        <button class="btn btn--primary" type="submit" form="new-agent-form" [disabled]="submitting()">Add to roster</button>
      </div>
    </tutti-dialog>

    <tutti-confirm-dialog
      #deleteDialog
      heading="Delete custom agent?"
      [text]="pendingDelete() ? 'Remove ' + pendingDelete()!.name + ' from your specialist roster?' : ''"
      confirmLabel="Delete"
      (confirmed)="confirmDelete()"
    />
  `,
  styles: `
    .hq-agents-empty { padding: var(--space-4); }
    .hq-del-btn { color: var(--color-danger-fg); }
  `,
})
export class AgentsPage {
  protected readonly store = inject(WorkspaceStore);
  protected readonly filterOptions = FILTER_OPTIONS;
  protected readonly createDomains = CREATE_DOMAINS;

  private readonly createDialog = viewChild<TuttiDialogComponent>('createDialog');
  private readonly deleteDialog = viewChild<TuttiConfirmDialogComponent>('deleteDialog');

  protected readonly selectedDomain = signal('All');
  protected readonly page = signal(1);
  protected readonly expandedId = signal<string | null>(null);

  protected readonly createOpen = signal(false);
  protected readonly name = signal('');
  protected readonly specialty = signal('');
  protected readonly domain = signal(CREATE_DOMAINS[0]);
  protected readonly nameError = signal('');
  protected readonly specialtyError = signal('');
  protected readonly formError = signal('');
  protected readonly submitting = signal(false);
  protected readonly pendingDelete = signal<Agent | null>(null);

  protected readonly filtered = computed<Agent[]>(() => {
    const sel = this.selectedDomain();
    const all = this.store.agents();
    if (sel === 'All') return all;
    return all.filter((a) => a.domain === sel);
  });

  protected readonly paged = computed(() => {
    const start = (this.page() - 1) * 5;
    return this.filtered().slice(start, start + 5);
  });

  protected setDomain(id: string): void {
    this.selectedDomain.set(id);
    this.page.set(1);
    this.expandedId.set(null);
  }

  protected toggleExpand(id: string): void {
    this.expandedId.update((cur) => (cur === id ? null : id));
  }

  protected statusDotClass(status: string): string {
    if (status === 'active') return 'hq-status-dot hq-status-dot--active';
    if (status === 'in-meeting') return 'hq-status-dot hq-status-dot--meeting';
    return 'hq-status-dot hq-status-dot--ready';
  }

  protected statusLabel(status: string): string {
    if (status === 'active') return 'Active';
    if (status === 'in-meeting') return 'In meeting';
    return 'Ready';
  }

  protected openCreate(): void {
    this.nameError.set('');
    this.specialtyError.set('');
    this.formError.set('');
    this.createDialog()?.show();
  }

  protected closeCreate(): void {
    this.createDialog()?.close();
  }

  protected requestDelete(agent: Agent): void {
    this.pendingDelete.set(agent);
    this.deleteDialog()?.show();
  }

  protected async confirmDelete(): Promise<void> {
    const target = this.pendingDelete();
    this.pendingDelete.set(null);
    if (!target) return;
    await this.store.deleteAgent(target);
    if (this.expandedId() === target.id) this.expandedId.set(null);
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
      this.formError.set('');
      this.closeCreate();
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
