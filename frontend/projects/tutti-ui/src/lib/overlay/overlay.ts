import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  computed,
  inject,
  input,
  model,
  output,
} from '@angular/core';
import { TuttiIconComponent, TuttiIconName } from '../icon/icon';

export interface TuttiMenuItem {
  id: string;
  label: string;
  icon?: TuttiIconName;
  danger?: boolean;
  /** Non-interactive indicator row (e.g. "Default dashboard"). */
  muted?: boolean;
  star?: boolean;
}

const STAR_PATH = 'm12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21 7 14.2 2 9.3l6.9-1z';

/** Filled Signal star used for the default dashboard (L2-008). */
@Component({
  selector: 'tutti-star',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `<svg class="hq-star" aria-hidden="true" viewBox="0 0 24 24"><path d="${STAR_PATH}" /></svg>`,
})
export class TuttiStarComponent {}

/**
 * Quiet `...` overflow menu (WAI-ARIA menu button). Closes on outside click and Escape,
 * returning focus to the trigger (L2-003, L2-013, L2-038).
 */
@Component({
  selector: 'tutti-overflow-menu',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TuttiIconComponent, TuttiStarComponent],
  template: `
    <div class="tutti-overflow">
      <button #trigger class="btn btn--ghost btn--icon" [class]="'btn btn--ghost btn--icon ' + triggerClass()" type="button"
              [attr.aria-label]="label()" aria-haspopup="menu" [attr.aria-expanded]="open()" (click)="toggle($event)">
        <tutti-icon name="more" size="sm" />
      </button>
      @if (open()) {
        <ul class="menu" role="menu" [attr.aria-label]="menuLabel() || label()" [attr.data-align]="align()" (keydown)="onMenuKey($event)">
          @for (item of items(); track item.id) {
            <li role="none">
              @if (item.muted) {
                <div class="menu__item menu__item--muted" role="menuitem" aria-disabled="true">
                  @if (item.star) {<tutti-star />} @else if (item.icon) {<tutti-icon [name]="item.icon" size="sm" />}
                  <span>{{ item.label }}</span>
                </div>
              } @else {
                <button class="menu__item" [class.menu__item--danger]="item.danger" type="button" role="menuitem" (click)="choose(item)">
                  @if (item.star) {<tutti-star />} @else if (item.icon) {<tutti-icon [name]="item.icon" size="sm" />}
                  <span>{{ item.label }}</span>
                </button>
              }
            </li>
          }
        </ul>
      }
    </div>
  `,
  styles: `
    .tutti-overflow { position: relative; }
    .menu { position: absolute; right: 0; top: calc(100% + var(--space-1)); z-index: var(--z-dropdown); min-width: 11rem; }
    .menu[data-align='start'] { left: 0; right: auto; }
  `,
})
export class TuttiOverflowMenuComponent {
  readonly label = input.required<string>();
  readonly menuLabel = input<string>('');
  readonly items = input.required<TuttiMenuItem[]>();
  readonly align = input<'start' | 'end'>('end');
  readonly triggerClass = input('');
  readonly open = model(false);
  readonly selected = output<TuttiMenuItem>();
  private readonly host = inject(ElementRef<HTMLElement>);

  protected toggle(event: MouseEvent): void {
    event.stopPropagation();
    this.open.set(!this.open());
    if (this.open()) queueMicrotask(() => this.focusItem(0));
  }

  protected choose(item: TuttiMenuItem): void {
    this.open.set(false);
    this.selected.emit(item);
  }

  protected onMenuKey(event: KeyboardEvent): void {
    const buttons = this.menuButtons();
    const idx = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.focusItem((idx + 1) % buttons.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.focusItem((idx - 1 + buttons.length) % buttons.length);
    }
  }

  @HostListener('document:click', ['$event'])
  protected onDocClick(event: MouseEvent): void {
    if (this.open() && !(this.host.nativeElement as HTMLElement).contains(event.target as Node)) this.open.set(false);
  }

  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    if (!this.open()) return;
    this.open.set(false);
    (this.host.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('button')?.focus();
  }

  private menuButtons(): HTMLButtonElement[] {
    return Array.from((this.host.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>('.menu button.menu__item'));
  }

  private focusItem(i: number): void {
    this.menuButtons()[i]?.focus();
  }
}

export interface TuttiFabTemplate {
  id: string;
  label: string;
  icon: TuttiIconName;
}

/** Circular 56px Signal floating action button with an accessible template menu (L2-012). */
@Component({
  selector: 'tutti-fab-menu',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TuttiIconComponent],
  template: `
    <div class="hq-fab-wrap">
      @if (open()) {
        <ul class="menu" role="menu" [attr.aria-label]="label()" (keydown)="onMenuKey($event)">
          @for (t of templates(); track t.id) {
            <li role="none">
              <button class="menu__item" type="button" role="menuitem" (click)="choose(t)">
                <tutti-icon [name]="t.icon" size="sm" /><span>{{ t.label }}</span>
              </button>
            </li>
          }
        </ul>
      }
      <button class="hq-fab" [class.hq-fab--open]="open()" type="button" [attr.aria-label]="label()" aria-haspopup="menu"
              [attr.aria-expanded]="open()" (click)="toggle($event)">
        <tutti-icon name="plus" />
      </button>
    </div>
  `,
  styles: `.menu { width: 13.5rem; }`,
})
export class TuttiFabMenuComponent {
  readonly label = input('Add card');
  readonly templates = input.required<TuttiFabTemplate[]>();
  readonly open = model(false);
  readonly selected = output<TuttiFabTemplate>();
  private readonly host = inject(ElementRef<HTMLElement>);

  protected toggle(event: MouseEvent): void {
    event.stopPropagation();
    this.open.set(!this.open());
    if (this.open()) queueMicrotask(() => (this.host.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('.menu__item')?.focus());
  }

  protected choose(t: TuttiFabTemplate): void {
    this.open.set(false);
    this.selected.emit(t);
  }

  protected onMenuKey(event: KeyboardEvent): void {
    const buttons = Array.from((this.host.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>('.menu button.menu__item'));
    if (buttons.length === 0) return;
    const idx = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      buttons[(idx + 1) % buttons.length]?.focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      buttons[(idx - 1 + buttons.length) % buttons.length]?.focus();
    }
  }

  @HostListener('document:click', ['$event'])
  protected onDocClick(event: MouseEvent): void {
    if (this.open() && !(this.host.nativeElement as HTMLElement).contains(event.target as Node)) this.open.set(false);
  }

  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    if (!this.open()) return;
    this.open.set(false);
    (this.host.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('.hq-fab')?.focus();
  }
}

/**
 * Anchored popover panel (e.g. the Chat folder picker). Closes on outside click / Escape.
 */
@Component({
  selector: 'tutti-popover',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (open()) {
      <div class="popover tutti-popover" role="dialog" [attr.aria-label]="label()" [attr.data-placement]="placement()">
        @if (heading()) {<div class="popover__title">{{ heading() }}</div>}
        <ng-content />
      </div>
    }
  `,
  styles: `
    :host { position: relative; display: block; }
    .tutti-popover { position: absolute; z-index: var(--z-popover); width: min(24rem, calc(100vw - 2rem)); display: flex; flex-direction: column; gap: var(--space-3); }
    .tutti-popover[data-placement='top'] { bottom: calc(100% + var(--space-2)); left: 0; }
    .tutti-popover[data-placement='bottom'] { top: calc(100% + var(--space-2)); left: 0; }
  `,
})
export class TuttiPopoverComponent {
  readonly label = input.required<string>();
  readonly heading = input('');
  readonly placement = input<'top' | 'bottom'>('top');
  readonly open = model(false);
  private readonly host = inject(ElementRef<HTMLElement>);

  @HostListener('document:click', ['$event'])
  protected onDocClick(event: MouseEvent): void {
    const el = this.host.nativeElement as HTMLElement;
    const anchor = el.parentElement;
    if (this.open() && !(anchor ?? el).contains(event.target as Node)) this.open.set(false);
  }

  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    if (this.open()) this.open.set(false);
  }
}

/** Modal confirmation dialog (focus moves to the safe action; Escape cancels). */
@Component({
  selector: 'tutti-confirm-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TuttiIconComponent],
  template: `
    @if (open()) {
      <div class="backdrop" (click)="cancel()"></div>
      <div class="dialog" role="dialog" aria-modal="true" aria-labelledby="tutti-confirm-title" aria-describedby="tutti-confirm-desc"
           (keydown)="onKeyDown($event)">
        <div class="dialog__panel dialog__panel--sm">
          <div class="dialog__header">
            <h2 class="dialog__title" id="tutti-confirm-title">{{ heading() }}</h2>
            <button class="btn btn--ghost btn--icon" type="button" aria-label="Close" (click)="cancel()"><tutti-icon name="x" size="sm" /></button>
          </div>
          <div class="dialog__body"><p id="tutti-confirm-desc" class="text-sm text-muted">{{ text() }}</p></div>
          <div class="dialog__footer">
            <button class="btn" type="button" data-autofocus (click)="cancel()">Cancel</button>
            <button class="btn btn--danger" type="button" (click)="confirm()">{{ confirmLabel() }}</button>
          </div>
        </div>
      </div>
    }
  `,
})
export class TuttiConfirmDialogComponent {
  readonly heading = input.required<string>();
  readonly text = input('');
  readonly confirmLabel = input('Delete');
  readonly open = model(false);
  readonly confirmed = output<void>();
  private readonly host = inject(ElementRef<HTMLElement>);
  private returnFocus: HTMLElement | null = null;

  show(): void {
    this.returnFocus = document.activeElement as HTMLElement | null;
    this.open.set(true);
    setTimeout(() => (this.host.nativeElement as HTMLElement).querySelector<HTMLElement>('[data-autofocus]')?.focus());
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.stopPropagation();
      this.cancel();
      return;
    }
    if (event.key !== 'Tab') return;
    const panel = (this.host.nativeElement as HTMLElement).querySelector<HTMLElement>('.dialog__panel');
    if (!panel) return;
    const focusables = Array.from(
      panel.querySelectorAll<HTMLElement>('button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'),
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

  protected cancel(): void {
    this.open.set(false);
    this.returnFocus?.focus();
  }

  protected confirm(): void {
    this.open.set(false);
    this.confirmed.emit();
    this.returnFocus?.focus();
  }
}

export type TuttiStateKind = 'loading' | 'empty' | 'error' | 'no-results' | 'ready';

/**
 * Shared loading / empty / no-results / error frame (L2-037, L2-049). Loading shows accessible skeletons
 * (aria-busy), empty, no-results, and error offer one clear next action.
 */
@Component({
  selector: 'tutti-state-frame',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TuttiIconComponent],
  template: `
    @switch (state()) {
      @case ('loading') {
        <div class="stack stack--sm" aria-busy="true" [attr.aria-label]="loadingLabel()" data-testid="state-loading">
          <span class="skeleton skeleton--title"></span>
          @for (n of skeletonRows(); track $index) {<span class="skeleton skeleton--block"></span>}
        </div>
      }
      @case ('no-results') {
        <div class="hq-page-state-card" data-testid="state-no-results">
          <div class="hq-page-state-card__lead">
            <div class="min-w-0">
              <div class="hq-page-state-card__title">{{ heading() }}</div>
              @if (text()) {<div class="hq-page-state-card__detail">{{ text() }}</div>}
            </div>
          </div>
          @if (actionLabel()) {
            <button class="btn btn--sm" type="button" (click)="action.emit()">{{ actionLabel() }}</button>
          }
        </div>
      }
      @case ('error') {
        <section class="empty empty--error" role="alert" data-testid="state-error">
          <div class="empty__icon" aria-hidden="true"><tutti-icon name="alert" /></div>
          <h2 class="empty__title">{{ heading() }}</h2>
          @if (text()) {<p class="empty__text">{{ text() }}</p>}
          <div class="empty__actions"><button class="btn btn--primary" type="button" (click)="action.emit()">{{ actionLabel() || 'Try again' }}</button></div>
        </section>
      }
      @case ('empty') {
        <section class="empty" data-testid="state-empty">
          <div class="empty__icon" aria-hidden="true"><tutti-icon [name]="icon()" /></div>
          <h2 class="empty__title">{{ heading() }}</h2>
          @if (text()) {<p class="empty__text">{{ text() }}</p>}
          @if (actionLabel()) {
            <div class="empty__actions"><button class="btn btn--primary" type="button" (click)="action.emit()">{{ actionLabel() }}</button></div>
          }
        </section>
      }
      @default {<ng-content />}
    }
  `,
})
export class TuttiStateFrameComponent {
  readonly state = input<TuttiStateKind>('ready');
  readonly heading = input('');
  readonly text = input('');
  readonly icon = input<TuttiIconName>('info');
  readonly actionLabel = input('');
  readonly loadingLabel = input('Loading');
  readonly rows = input(3);
  readonly action = output<void>();
  protected readonly skeletonRows = computed(() => Array.from({ length: this.rows() }));
}
