import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  inject,
  input,
  model,
} from '@angular/core';
import { TuttiIconComponent } from '../icon/icon';

let dialogUid = 0;

/** General-purpose container card aligned to design-system surface tokens. */
@Component({
  selector: 'tutti-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      class="hq-card"
      [class.hq-card--interactive]="interactive()"
      [class.hq-card--selected]="selected()"
      [class.hq-card--edit]="edit()"
    >
      @if (title()) {
        <header class="hq-card__head">
          <div class="hq-card__title-wrap">
            <h3 class="hq-card__title">{{ title() }}</h3>
          </div>
          <ng-content select="[cardHeadActions]" />
        </header>
      }
      <div [class]="title() ? 'hq-card__body' : ''">
        <ng-content />
      </div>
      <ng-content select="[cardFooter]" />
    </section>
  `,
})
export class TuttiCardComponent {
  readonly title = input('');
  readonly interactive = input(false);
  readonly selected = input(false);
  readonly edit = input(false);
}

/** Accessible general-purpose modal dialog with Escape dismissal and focus return (L2-038). */
@Component({
  selector: 'tutti-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TuttiIconComponent],
  template: `
    @if (open()) {
      <div class="backdrop" (click)="close()"></div>
      <div
        class="dialog"
        role="dialog"
        aria-modal="true"
        [attr.aria-labelledby]="titleId"
        (keydown)="onKeyDown($event)"
      >
        <div
          class="dialog__panel"
          [class.dialog__panel--sm]="size() === 'sm'"
          [class.dialog__panel--lg]="size() === 'lg'"
        >
          <div class="dialog__header">
            <h2 class="dialog__title" [id]="titleId">{{ heading() }}</h2>
            <button
              type="button"
              class="btn btn--ghost btn--icon"
              aria-label="Close dialog"
              (click)="close()"
            >
              <tutti-icon name="x" size="sm" />
            </button>
          </div>
          <div class="dialog__body">
            <ng-content />
          </div>
          <ng-content select="[dialogFooter]" />
        </div>
      </div>
    }
  `,
})
export class TuttiDialogComponent {
  readonly heading = input.required<string>();
  readonly size = input<'sm' | 'md' | 'lg'>('md');
  readonly open = model(false);
  protected readonly titleId = `tutti-dialog-title-${++dialogUid}`;
  private readonly host = inject(ElementRef<HTMLElement>);
  private returnFocus: HTMLElement | null = null;

  show(): void {
    this.returnFocus = document.activeElement as HTMLElement | null;
    this.open.set(true);
    setTimeout(() => {
      const panel = (this.host.nativeElement as HTMLElement).querySelector<HTMLElement>('.dialog__panel');
      const target = panel?.querySelector<HTMLElement>('[data-autofocus], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled])');
      target?.focus();
    });
  }

  close(): void {
    this.open.set(false);
    this.returnFocus?.focus();
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.stopPropagation();
      this.close();
      return;
    }
    if (event.key !== 'Tab') return;
    const panel = (this.host.nativeElement as HTMLElement).querySelector<HTMLElement>('.dialog__panel');
    if (!panel) return;
    const focusables = Array.from(
      panel.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    );
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    if (this.open()) this.close();
  }
}

/** Accessible tooltip surface with optional keyboard shortcut hint. */
@Component({
  selector: 'tutti-tooltip',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: inline-flex' },
  template: `
    <span class="tooltip" role="tooltip">
      <span>{{ text() }}</span>
      @if (shortcut()) {
        <kbd>{{ shortcut() }}</kbd>
      }
    </span>
  `,
})
export class TuttiTooltipComponent {
  readonly text = input.required<string>();
  readonly shortcut = input('');
}

/** Horizontal, vertical, or labeled divider primitive. */
@Component({
  selector: 'tutti-divider',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: block' },
  template: `
    @if (label()) {
      <div class="divider--label" role="separator">{{ label() }}</div>
    } @else if (orientation() === 'vertical') {
      <div class="divider--vertical" role="separator" aria-orientation="vertical"></div>
    } @else {
      <hr class="divider" />
    }
  `,
})
export class TuttiDividerComponent {
  readonly orientation = input<'horizontal' | 'vertical'>('horizontal');
  readonly label = input('');
}

/** Centered max-width container layout primitive. */
@Component({
  selector: '[tuttiContainer]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'container' },
  template: `<ng-content />`,
})
export class TuttiContainerDirective {}

/** Vertical flex stack layout primitive. */
@Component({
  selector: '[tuttiStack]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'stack',
    '[class.stack--xs]': 'gap() === "xs"',
    '[class.stack--sm]': 'gap() === "sm"',
    '[class.stack--md]': 'gap() === "md"',
    '[class.stack--lg]': 'gap() === "lg"',
  },
  template: `<ng-content />`,
})
export class TuttiStackDirective {
  readonly gap = input<'xs' | 'sm' | 'md' | 'lg' | 'default'>('default');
}

/** Horizontal wrapping cluster layout primitive. */
@Component({
  selector: '[tuttiCluster]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'cluster',
    '[class.cluster--md]': 'gap() === "md"',
    '[class.cluster--between]': 'justify() === "between"',
    '[class.cluster--end]': 'justify() === "end"',
  },
  template: `<ng-content />`,
})
export class TuttiClusterDirective {
  readonly gap = input<'default' | 'md'>('default');
  readonly justify = input<'start' | 'between' | 'end'>('start');
}

/** Responsive grid layout primitive. */
@Component({
  selector: '[tuttiGrid]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'grid' },
  template: `<ng-content />`,
})
export class TuttiGridDirective {}

/** General-purpose operator/entity avatar (supports round/user/status dot). */
@Component({
  selector: 'tutti-avatar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: inline-flex' },
  template: `
    <span
      class="avatar"
      [class.avatar--sm]="size() === 'sm'"
      [class.avatar--lg]="size() === 'lg'"
      [class.avatar--round]="round()"
      [class.avatar--user]="user()"
      role="img"
      [attr.aria-label]="label() || initials()"
    >
      {{ initials() }}
      @if (online()) {
        <span class="avatar__status" aria-hidden="true"></span>
      }
    </span>
  `,
})
export class TuttiAvatarComponent {
  readonly initials = input.required<string>();
  readonly label = input('');
  readonly size = input<'sm' | 'md' | 'lg'>('md');
  readonly round = input(false);
  readonly user = input(false);
  readonly online = input(false);
}

/** Pill chip directive applied directly to native `<button>` or `<a>` elements. */
@Component({
  selector: 'button[tuttiChip], a[tuttiChip]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'chip',
    '[class.chip--sm]': 'size() === "sm"',
  },
  template: `<ng-content />`,
})
export class TuttiChipDirective {
  readonly size = input<'sm' | 'md'>('md');
}
