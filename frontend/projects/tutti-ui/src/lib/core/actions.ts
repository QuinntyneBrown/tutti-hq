import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { TuttiIconComponent } from '../icon/icon';
import { TuttiMenuItem, TuttiStarComponent } from '../overlay/overlay';

export type TuttiButtonVariant = 'default' | 'primary' | 'ink' | 'danger' | 'ghost' | 'link';
export type TuttiButtonSize = 'sm' | 'md' | 'lg';

/**
 * Design-system button directive applied directly to native `<button>` or `<a>`
 * elements so keyboard, focus, disabled, and accessible-name semantics stay native
 * with zero nested interactive controls (L2-038, L2-042).
 */
@Component({
  selector: 'button[tuttiButton], a[tuttiButton]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'btn',
    '[class.btn--primary]': 'variant() === "primary"',
    '[class.btn--ink]': 'variant() === "ink"',
    '[class.btn--danger]': 'variant() === "danger"',
    '[class.btn--ghost]': 'variant() === "ghost"',
    '[class.btn--link]': 'variant() === "link"',
    '[class.btn--sm]': 'size() === "sm"',
    '[class.btn--lg]': 'size() === "lg"',
    '[class.btn--icon]': 'icon()',
    '[class.btn--block]': 'block()',
    '[attr.aria-busy]': 'loading() ? "true" : null',
  },
  template: `<ng-content />`,
})
export class TuttiButtonDirective {
  readonly variant = input<TuttiButtonVariant>('default');
  readonly size = input<TuttiButtonSize>('md');
  readonly icon = input(false);
  readonly block = input(false);
  readonly loading = input(false);
}

export type TuttiLinkVariant = 'default' | 'standalone' | 'muted';

/** Design-system link styling applied directly to native `<a>` elements (L2-038, L2-042). */
@Component({
  selector: 'a[tuttiLink]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'link',
    '[class.link--standalone]': 'variant() === "standalone"',
    '[class.link--muted]': 'variant() === "muted"',
  },
  template: `<ng-content />`,
})
export class TuttiLinkDirective {
  readonly variant = input<TuttiLinkVariant>('default');
}

export interface TuttiSegmentOption {
  value: string;
  label: string;
  disabled?: boolean;
}

/** Accessible segmented toggle control (e.g. Live / Edit, theme switcher) (L2-011, L2-038). */
@Component({
  selector: 'tutti-segmented-control',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="hq-segment" role="group" [attr.aria-label]="label()">
      @for (o of options(); track o.value) {
        <button
          type="button"
          class="hq-segment__item"
          [class.hq-segment__item--accent]="accent()"
          [disabled]="o.disabled ?? false"
          [attr.aria-pressed]="value() === o.value"
          (click)="select(o.value)"
        >
          {{ o.label }}
        </button>
      }
    </div>
  `,
})
export class TuttiSegmentedControlComponent {
  readonly label = input.required<string>();
  readonly options = input.required<TuttiSegmentOption[]>();
  readonly value = model.required<string>();
  readonly accent = input(false);

  protected select(next: string): void {
    this.value.set(next);
  }
}

/** Standalone WAI-ARIA `role="menu"` list primitive (L2-038, L2-042). */
@Component({
  selector: 'tutti-menu',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TuttiIconComponent, TuttiStarComponent],
  template: `
    <ul class="menu" role="menu" [attr.aria-label]="label()">
      @if (heading()) {
        <li class="menu__heading" role="presentation">{{ heading() }}</li>
      }
      @for (item of items(); track item.id) {
        <li role="none">
          @if (item.muted) {
            <div class="menu__item menu__item--muted" role="menuitem" aria-disabled="true">
              @if (item.star) {
                <tutti-star />
              } @else if (item.icon) {
                <tutti-icon [name]="item.icon" size="sm" />
              }
              <span>{{ item.label }}</span>
            </div>
          } @else {
            <button
              type="button"
              class="menu__item"
              [class.menu__item--danger]="item.danger"
              role="menuitem"
              (click)="selected.emit(item)"
            >
              @if (item.star) {
                <tutti-star />
              } @else if (item.icon) {
                <tutti-icon [name]="item.icon" size="sm" />
              }
              <span>{{ item.label }}</span>
            </button>
          }
        </li>
      }
    </ul>
  `,
})
export class TuttiMenuComponent {
  readonly label = input.required<string>();
  readonly heading = input('');
  readonly items = input.required<TuttiMenuItem[]>();
  readonly selected = output<TuttiMenuItem>();
  protected readonly hasItems = computed(() => this.items().length > 0);
}
