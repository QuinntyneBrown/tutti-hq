import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/**
 * Loading placeholder block using the design system `.skeleton` classes (L2-037).
 */
@Component({
  selector: 'tutti-skeleton',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `<span [class]="cls()" aria-hidden="true"></span>`,
})
export class TuttiSkeletonComponent {
  readonly variant = input<'line' | 'short' | 'title' | 'circle' | 'block'>('line');
  protected readonly cls = computed(() => `skeleton skeleton--${this.variant()}`);
}

/**
 * Indeterminate circular loading spinner using `.spinner` classes (L2-037, L2-038).
 */
@Component({
  selector: 'tutti-spinner',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span [class]="cls()" role="status" [attr.aria-label]="label()"></span>
  `,
})
export class TuttiSpinnerComponent {
  readonly size = input<'sm' | 'md' | 'lg'>('md');
  readonly label = input('Loading');
  protected readonly cls = computed(() => (this.size() === 'md' ? 'spinner' : `spinner spinner--${this.size()}`));
}

/**
 * Accessible horizontal progress bar using `.progress` classes (L2-037, L2-038).
 */
@Component({
  selector: 'tutti-progress-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [class]="rootClass()" role="progressbar" [attr.aria-label]="label()"
         [attr.aria-valuemin]="indeterminate() ? null : 0"
         [attr.aria-valuemax]="indeterminate() ? null : max()"
         [attr.aria-valuenow]="indeterminate() ? null : clamped()">
      <div class="progress__bar" [style.width.%]="indeterminate() ? null : percent()"></div>
    </div>
  `,
})
export class TuttiProgressBarComponent {
  readonly label = input('Progress');
  readonly value = input(0);
  readonly max = input(100);
  readonly tone = input<'default' | 'success' | 'danger'>('default');
  readonly indeterminate = input(false);

  protected readonly clamped = computed(() => Math.max(0, Math.min(this.max(), this.value())));
  protected readonly percent = computed(() => (this.max() <= 0 ? 0 : (this.clamped() / this.max()) * 100));
  protected readonly rootClass = computed(() => {
    const classes = ['progress'];
    if (this.tone() !== 'default') classes.push(`progress--${this.tone()}`);
    if (this.indeterminate()) classes.push('progress--indeterminate');
    return classes.join(' ');
  });
}
