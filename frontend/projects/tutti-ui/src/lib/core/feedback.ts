import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TuttiIconComponent, TuttiIconName } from '../icon/icon';

export type TuttiAlertTone = 'info' | 'success' | 'warning' | 'danger';

/** Inline callout alert with accessible live role (`alert` for danger, `status` otherwise). */
@Component({
  selector: 'tutti-alert',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TuttiIconComponent],
  template: `
    <div
      [class]="tone() === 'info' ? 'alert' : 'alert alert--' + tone()"
      [attr.role]="tone() === 'danger' ? 'alert' : 'status'"
    >
      <tutti-icon [name]="icon()" size="sm" />
      <div class="alert__body">
        @if (title()) {
          <div class="alert__title">{{ title() }}</div>
        }
        <div class="text-sm"><ng-content /></div>
      </div>
    </div>
  `,
})
export class TuttiAlertComponent {
  readonly tone = input<TuttiAlertTone>('info');
  readonly title = input('');
  protected readonly icon = computed<TuttiIconName>(() => {
    switch (this.tone()) {
      case 'success':
        return 'check';
      case 'warning':
      case 'danger':
        return 'alert';
      default:
        return 'info';
    }
  });
}

export type TuttiInlineMessageTone = 'help' | 'error' | 'success';

/** Concise inline feedback message for form controls and micro-states. */
@Component({
  selector: 'tutti-inline-message',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      [class]="cls()"
      [attr.role]="tone() === 'error' ? 'alert' : tone() === 'success' ? 'status' : null"
    >
      <ng-content />
    </span>
  `,
})
export class TuttiInlineMessageComponent {
  readonly tone = input<TuttiInlineMessageTone>('help');
  protected readonly cls = computed(() => {
    switch (this.tone()) {
      case 'error':
        return 'field__error';
      case 'success':
        return 'field__success';
      default:
        return 'field__help';
    }
  });
}
