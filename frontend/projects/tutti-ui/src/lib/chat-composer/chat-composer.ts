import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TuttiIconComponent } from '../icon/icon';

/**
 * Shared chat composer shell with projected chips, error alert, accessible multiline
 * textarea (Ctrl/Cmd+Enter submit), action bar slot, and disabled-when-empty send button (L2-022, L2-047).
 */
@Component({
  selector: 'tutti-chat-composer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TuttiIconComponent],
  template: `
    <form class="hq-composer" novalidate [attr.aria-label]="ariaLabel()" (submit)="onSubmit($event)">
      <ng-content select="[composerChips]" />
      <ng-content select="[composerError]" />
      <label class="visually-hidden" [attr.for]="inputId()">{{ inputLabel() }}</label>
      <textarea
        class="hq-composer__textarea"
        [id]="inputId()"
        [rows]="rows()"
        [placeholder]="placeholder()"
        [value]="value()"
        (input)="valueChange.emit($any($event.target).value)"
        (keydown)="onKeyDown($event)"
      ></textarea>
      <div class="hq-composer__bar">
        <div class="cluster">
          <ng-content select="[composerActions]" />
        </div>
        <button
          class="btn btn--primary"
          [class.btn--icon]="iconOnlySend()"
          type="submit"
          [attr.aria-label]="iconOnlySend() ? sendLabel() : null"
          [disabled]="!canSend()"
          data-testid="chat-send"
        >
          @if (iconOnlySend()) {
            <tutti-icon name="arrow-up" size="sm" />
          } @else {
            <span>{{ sendLabel() }}</span>
            <tutti-icon name="send" size="sm" />
          }
        </button>
      </div>
    </form>
  `,
})
export class TuttiChatComposerComponent {
  readonly inputId = input('chat-input');
  readonly inputLabel = input('Message');
  readonly ariaLabel = input('Send message');
  readonly placeholder = input('Message…');
  readonly value = input('');
  readonly rows = input(3);
  readonly canSend = input(false);
  readonly sendLabel = input('Send');
  readonly iconOnlySend = input(false);

  readonly valueChange = output<string>();
  readonly submitted = output<void>();

  protected onKeyDown(event: KeyboardEvent): void {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter' && this.canSend()) {
      event.preventDefault();
      this.submitted.emit();
    }
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    if (!this.canSend()) return;
    this.submitted.emit();
  }
}
