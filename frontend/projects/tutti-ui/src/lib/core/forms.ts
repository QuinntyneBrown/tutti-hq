import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';

let fieldUid = 0;

export type TuttiControlSize = 'sm' | 'md' | 'lg';

/** Design-system text input directive applied directly to native `<input>` elements. */
@Component({
  selector: 'input[tuttiInput]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'input',
    '[class.input--sm]': 'size() === "sm"',
    '[class.input--lg]': 'size() === "lg"',
  },
  template: ``,
})
export class TuttiInputDirective {
  readonly size = input<TuttiControlSize>('md');
}

/** Design-system textarea directive applied directly to native `<textarea>` elements. */
@Component({
  selector: 'textarea[tuttiTextarea]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'textarea',
  },
  template: ``,
})
export class TuttiTextareaDirective {}

/** Design-system select directive applied directly to native `<select>` elements. */
@Component({
  selector: 'select[tuttiSelect]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'select',
    '[class.select--sm]': 'size() === "sm"',
    '[class.select--lg]': 'size() === "lg"',
  },
  template: ``,
})
export class TuttiSelectDirective {
  readonly size = input<TuttiControlSize>('md');
}

/** Form field wrapper with label, optional required indicator, help, error, and success feedback. */
@Component({
  selector: 'tutti-form-field',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="field">
      <label class="field__label" [attr.for]="fieldId()">
        {{ label() }}
        @if (required()) {
          <span class="field__req" aria-hidden="true">*</span>
        }
      </label>
      <ng-content />
      @if (error()) {
        <span class="field__error" role="alert" [id]="fieldId() + '-error'">{{ error() }}</span>
      } @else if (success()) {
        <span class="field__success" role="status" [id]="fieldId() + '-success'">{{ success() }}</span>
      } @else if (help()) {
        <span class="field__help" [id]="fieldId() + '-help'">{{ help() }}</span>
      }
    </div>
  `,
})
export class TuttiFormFieldComponent {
  readonly label = input.required<string>();
  readonly fieldId = input<string>(`tutti-field-${++fieldUid}`);
  readonly required = input(false);
  readonly help = input('');
  readonly error = input('');
  readonly success = input('');
}

/** Horizontal inline form row layout primitive. */
@Component({
  selector: '[tuttiFormRow]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'form-row' },
  template: `<ng-content />`,
})
export class TuttiFormRowDirective {}

/** Responsive 1- or 2-column form grid layout primitive. */
@Component({
  selector: '[tuttiFormGrid]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'form-grid',
    '[class.form-grid--2]': 'columns() === 2',
  },
  template: `<ng-content />`,
})
export class TuttiFormGridDirective {
  readonly columns = input<1 | 2>(1);
}

/** Footer form action bar layout primitive. */
@Component({
  selector: '[tuttiFormActions]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'form-actions' },
  template: `<ng-content />`,
})
export class TuttiFormActionsDirective {}

/** Accessible checkbox control with optional description (L2-038, L2-042). */
@Component({
  selector: 'tutti-checkbox',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <label class="check" [attr.for]="inputId()">
      <input
        class="check__input"
        type="checkbox"
        [id]="inputId()"
        [checked]="checked()"
        [disabled]="disabled()"
        [attr.aria-invalid]="invalid() ? 'true' : null"
        (change)="checked.set($any($event.target).checked)"
      />
      <span>
        <span>{{ label() }}</span>
        @if (description()) {
          <span class="check__desc">{{ description() }}</span>
        }
      </span>
    </label>
  `,
})
export class TuttiCheckboxComponent {
  readonly label = input.required<string>();
  readonly description = input('');
  readonly inputId = input<string>(`tutti-check-${++fieldUid}`);
  readonly checked = model(false);
  readonly disabled = input(false);
  readonly invalid = input(false);
}

export interface TuttiRadioOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

/** Accessible fieldset radio group with standard or card appearance (L2-038, L2-042). */
@Component({
  selector: 'tutti-radio-group',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fieldset class="fieldset">
      <legend class="fieldset__legend">{{ legend() }}</legend>
      @for (o of options(); track o.value) {
        <label [class]="card() ? 'radio-card' : 'radio'">
          <input
            class="radio__input"
            type="radio"
            [name]="name()"
            [value]="o.value"
            [checked]="value() === o.value"
            [disabled]="o.disabled ?? false"
            (change)="value.set(o.value)"
          />
          <span>
            <span>{{ o.label }}</span>
            @if (o.description) {
              <span class="radio__desc">{{ o.description }}</span>
            }
          </span>
        </label>
      }
    </fieldset>
  `,
})
export class TuttiRadioGroupComponent {
  readonly name = input.required<string>();
  readonly legend = input.required<string>();
  readonly options = input.required<TuttiRadioOption[]>();
  readonly value = model.required<string>();
  readonly card = input(false);
}

/** Accessible toggle switch (`role="switch"`) (L2-038, L2-042). */
@Component({
  selector: 'tutti-switch',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <label class="switch" [attr.for]="inputId()">
      <input
        class="switch__input"
        type="checkbox"
        role="switch"
        [id]="inputId()"
        [checked]="checked()"
        [disabled]="disabled()"
        [attr.aria-checked]="ariaChecked()"
        (change)="checked.set($any($event.target).checked)"
      />
      <span>{{ label() }}</span>
    </label>
  `,
})
export class TuttiSwitchComponent {
  readonly label = input.required<string>();
  readonly inputId = input<string>(`tutti-switch-${++fieldUid}`);
  readonly checked = model(false);
  readonly disabled = input(false);
  protected readonly ariaChecked = computed(() => (this.checked() ? 'true' : 'false'));
}
