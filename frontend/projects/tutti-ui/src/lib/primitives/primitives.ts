import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TuttiIconComponent, TuttiIconName } from '../icon/icon';

export type TuttiBadgeTone = 'neutral' | 'success' | 'accent' | 'info' | 'warning' | 'danger';

/** Status / category badge. */
@Component({
  selector: 'tutti-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `<span [class]="tone() === 'neutral' ? 'badge' : 'badge badge--' + tone()"><ng-content /></span>`,
})
export class TuttiBadgeComponent {
  readonly tone = input<TuttiBadgeTone>('neutral');
}

/** Agent availability → badge tone and label (Active Forest, In meeting Signal, Ready neutral) (L2-025). */
export function tuttiAgentStatus(status: string): { tone: TuttiBadgeTone; label: string } {
  switch (status) {
    case 'active':
      return { tone: 'success', label: 'Active' };
    case 'in-meeting':
      return { tone: 'accent', label: 'In meeting' };
    default:
      return { tone: 'neutral', label: 'Ready' };
  }
}

export interface TuttiChipOption {
  id: string;
  label: string;
}

/** Single-select filter pills (toggle buttons with aria-pressed) (L2-025). */
@Component({
  selector: 'tutti-filter-chips',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="cluster" role="group" [attr.aria-label]="label()">
      @for (o of options(); track o.id) {
        <button class="chip" type="button" [attr.aria-pressed]="o.id === selectedId()" (click)="select.emit(o.id)">{{ o.label }}</button>
      }
    </div>
  `,
})
export class TuttiFilterChipsComponent {
  readonly label = input.required<string>();
  readonly options = input.required<TuttiChipOption[]>();
  readonly selectedId = input<string | null>(null);
  readonly select = output<string>();
}

const SEEDED_AGENT_CLASS: Record<string, string> = {
  'tutti-bot': 'tutti',
  atlas: 'atlas',
  luma: 'luma',
  clara: 'clara',
  nora: 'nora',
  penn: 'penn',
  vera: 'vera',
  milo: 'milo',
};

/** Agent avatar: Tutti Bot shows the mark; seeded agents use token tints; custom agents use their tint. */
@Component({
  selector: 'tutti-agent-avatar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    <span [class]="cls()" [style.background]="seeded() ? null : tint()" [style.color]="seeded() ? null : 'var(--color-fg-on-solid)'" aria-hidden="true">
      @if (agentId() === 'tutti-bot') {
        <svg viewBox="0 0 64 64" [attr.width]="size() === 'sm' ? 12 : 18" [attr.height]="size() === 'sm' ? 12 : 18" aria-hidden="true">
          <path d="M 35 52.5 H 21.5 A 10 10 0 0 1 11.5 42.5 V 21.5 A 10 10 0 0 1 21.5 11.5 H 42.5 A 10 10 0 0 1 52.5 21.5 V 35" fill="none" stroke="#F6F3EE" stroke-width="10.5" stroke-linecap="round" stroke-linejoin="round" />
          <circle cx="51.75" cy="51.75" r="6.25" fill="#F6F3EE" />
          <circle cx="32" cy="32" r="9.5" fill="#FFFFFF" />
        </svg>
      } @else {
        {{ initials() }}
      }
    </span>
  `,
})
export class TuttiAgentAvatarComponent {
  readonly agentId = input.required<string>();
  readonly initials = input('');
  readonly tint = input('var(--color-fg-muted)');
  readonly size = input<'md' | 'sm'>('md');
  protected readonly seeded = computed(() => SEEDED_AGENT_CLASS[this.agentId()] !== undefined);
  protected readonly cls = computed(() => {
    const base = this.size() === 'sm' ? 'hq-agent-badge-sm' : 'hq-agent-avatar';
    const key = SEEDED_AGENT_CLASS[this.agentId()];
    return key ? `${base} hq-agent-avatar--${key}` : base;
  });
}

/** Family member avatar with member tint token (`vanessa`, `olivia`, `makayla`). */
@Component({
  selector: 'tutti-member-avatar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `<span [class]="'hq-member-avatar hq-member-avatar--' + tone() + (large() ? ' hq-member-avatar--lg' : '')" aria-hidden="true">{{ initials() }}</span>`,
})
export class TuttiMemberAvatarComponent {
  readonly tone = input.required<string>();
  readonly initials = input.required<string>();
  readonly large = input(false);
}

/** Attachment chip with kind icon, monospace size and accessible remove button (L2-023). */
@Component({
  selector: 'tutti-file-chip',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TuttiIconComponent],
  host: { style: 'display: contents' },
  template: `
    <span class="hq-file-chip" [attr.data-kind]="kind()" data-testid="file-chip">
      <tutti-icon [name]="icon()" size="sm" /><span class="truncate">{{ name() }}</span><span class="mono text-muted">{{ size() }}</span>
      @if (removable()) {
        <button class="btn btn--ghost btn--icon tutti-chip-x" type="button" [attr.aria-label]="'Remove ' + name()" (click)="remove.emit()"><tutti-icon name="x" size="sm" /></button>
      }
    </span>
  `,
  styles: `.tutti-chip-x { width: var(--target-min); height: var(--target-min); min-width: var(--target-min); min-height: var(--target-min); }`,
})
export class TuttiFileChipComponent {
  readonly name = input.required<string>();
  readonly size = input('');
  readonly kind = input<'doc' | 'image' | 'code' | 'data'>('doc');
  readonly removable = input(true);
  readonly remove = output<void>();
  protected readonly icon = computed<TuttiIconName>(() => ({ doc: 'file', image: 'image', code: 'code', data: 'table' }) [this.kind()] as TuttiIconName);
}

/** Working-folder chip (monospace path, removable) (L2-024). */
@Component({
  selector: 'tutti-folder-chip',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TuttiIconComponent],
  host: { style: 'display: contents' },
  template: `
    <span class="hq-folder-chip" data-testid="folder-chip">
      <tutti-icon name="folder" size="sm" /><span class="truncate">{{ path() }}</span>
      @if (removable()) {
        <button class="btn btn--ghost btn--icon tutti-chip-x" type="button" aria-label="Remove working folder" (click)="remove.emit()"><tutti-icon name="x" size="sm" /></button>
      }
    </span>
  `,
  styles: `.tutti-chip-x { width: var(--target-min); height: var(--target-min); min-width: var(--target-min); min-height: var(--target-min); }`,
})
export class TuttiFolderChipComponent {
  readonly path = input.required<string>();
  readonly removable = input(true);
  readonly remove = output<void>();
}

export interface TuttiPriority {
  id: string;
  text: string;
  done: boolean;
  due?: string | null;
}

/**
 * "Active priorities" checklist with inline add form (L2-019, L2-021). Rows toggle on click,
 * completed rows use Forest check + strikethrough; blank items are rejected inline.
 */
@Component({
  selector: 'tutti-priority-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TuttiIconComponent],
  template: `
    <form class="form-row" novalidate (submit)="submit($event)">
      <div class="field tutti-priority-field">
        <label class="visually-hidden" [for]="inputId()">{{ addLabel() }}</label>
        <input class="input" [id]="inputId()" type="text" [placeholder]="placeholder()" [value]="draft()"
               [attr.aria-invalid]="error() ? 'true' : null" [attr.aria-describedby]="error() ? inputId() + '-err' : null"
               (input)="draft.set($any($event.target).value); error.set('')" />
        @if (error()) {<span class="field__error" [id]="inputId() + '-err'">{{ error() }}</span>}
      </div>
      <button class="btn btn--ink" type="submit"><tutti-icon name="plus" size="sm" /><span>Add</span></button>
    </form>
    <div class="stack stack--sm" data-testid="priority-list">
      @for (t of items(); track t.id) {
        <label class="hq-priority-row" data-testid="priority-row">
          <span class="hq-priority-row__left">
            <input class="hq-priority-check" type="checkbox" [checked]="t.done" (change)="toggle.emit(t)" />
            <span [class.hq-priority-row__text--done]="t.done">{{ t.text }}</span>
          </span>
          @if (t.due) {<span class="hq-priority-row__due">{{ t.due }}</span>}
        </label>
      } @empty {
        <p class="text-caption text-muted" data-testid="priority-empty">No priorities yet.</p>
      }
    </div>
  `,
  styles: `
    :host { display: flex; flex-direction: column; gap: var(--space-4); }
    .tutti-priority-field { flex: 1; min-width: 0; }
    .form-row { align-items: flex-start; }
  `,
})
export class TuttiPriorityListComponent {
  readonly items = input.required<TuttiPriority[]>();
  readonly placeholder = input('Add an item…');
  readonly addLabel = input('Add an item');
  readonly inputId = input('priority-input');
  readonly add = output<string>();
  readonly toggle = output<TuttiPriority>();
  protected readonly draft = signal('');
  protected readonly error = signal('');

  protected submit(event: Event): void {
    event.preventDefault();
    const text = this.draft().trim();
    if (!text) {
      this.error.set('Enter an item before adding it.');
      return;
    }
    if (text.length > 500) {
      this.error.set('Keep items to 500 characters or fewer.');
      return;
    }
    this.add.emit(text);
    this.draft.set('');
  }
}

export interface TuttiCrumb {
  label: string;
  link: string;
}

/** Breadcrumb trail (L2-019, L2-021). */
@Component({
  selector: 'tutti-breadcrumb',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, TuttiIconComponent],
  template: `
    <nav class="hq-breadcrumb" aria-label="Breadcrumb">
      @for (c of crumbs(); track c.link; let last = $last) {
        <a [routerLink]="c.link">{{ c.label }}</a>
        @if (!last) {<tutti-icon name="chevron-right" size="sm" />}
      }
    </nav>
  `,
})
export class TuttiBreadcrumbComponent {
  readonly crumbs = input.required<TuttiCrumb[]>();
}
