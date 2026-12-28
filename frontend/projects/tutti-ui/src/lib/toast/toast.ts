import { ChangeDetectionStrategy, Component, Injectable, computed, inject, signal } from '@angular/core';
import { TuttiIconComponent, TuttiIconName } from '../icon/icon';

export type TuttiToastTone = 'info' | 'success' | 'warning' | 'danger';
export interface TuttiToast {
  id: number;
  tone: TuttiToastTone;
  title: string;
  text?: string;
}

export const TUTTI_TOAST_DURATION_MS = 3200;

/**
 * Calm bottom-center workspace toasts (L2-007). Routine confirmations share a single
 * slot whose 3200 ms timer resets when a newer confirmation arrives; danger toasts
 * stack and use role="alert". Toasts never take focus.
 */
@Injectable({ providedIn: 'root' })
export class TuttiToastService {
  private seq = 0;
  private readonly timers = new Map<number, ReturnType<typeof setTimeout>>();
  readonly toasts = signal<TuttiToast[]>([]);

  /** Routine confirmation (replaces the previous routine toast and resets the timer). */
  show(title: string, tone: Exclude<TuttiToastTone, 'danger'> = 'success', text?: string): TuttiToast {
    const routine = this.toasts().filter((t) => t.tone !== 'danger');
    routine.forEach((t) => this.dismiss(t.id));
    return this.push({ id: ++this.seq, tone, title, text });
  }

  danger(title: string, text?: string): TuttiToast {
    return this.push({ id: ++this.seq, tone: 'danger', title, text });
  }

  dismiss(id: number): void {
    const timer = this.timers.get(id);
    if (timer) clearTimeout(timer);
    this.timers.delete(id);
    this.toasts.update((list) => list.filter((t) => t.id !== id));
  }

  private push(toast: TuttiToast): TuttiToast {
    this.toasts.update((list) => [...list, toast]);
    this.timers.set(
      toast.id,
      setTimeout(() => this.dismiss(toast.id), toast.tone === 'danger' ? TUTTI_TOAST_DURATION_MS * 2 : TUTTI_TOAST_DURATION_MS),
    );
    return toast;
  }
}

const TONE_ICON: Record<TuttiToastTone, TuttiIconName> = {
  info: 'info',
  success: 'check-circle',
  warning: 'alert',
  danger: 'alert',
};

@Component({
  selector: 'tutti-toast-host',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TuttiIconComponent],
  template: `
    <div class="toast-region" role="status" aria-live="polite" data-testid="toast-region">
      @for (toast of routine(); track toast.id) {
        <div class="toast" [class]="'toast toast--' + toast.tone" data-testid="toast">
          <tutti-icon [name]="icon[toast.tone]" />
          <div class="toast__body">
            <div class="toast__title">{{ toast.title }}</div>
            @if (toast.text) {<div class="toast__text">{{ toast.text }}</div>}
          </div>
          <button class="close" type="button" aria-label="Dismiss" (click)="toasts.dismiss(toast.id)"><tutti-icon name="x" size="sm" /></button>
        </div>
      }
      @for (toast of alerts(); track toast.id) {
        <div class="toast toast--danger" role="alert" data-testid="toast">
          <tutti-icon [name]="icon.danger" />
          <div class="toast__body">
            <div class="toast__title">{{ toast.title }}</div>
            @if (toast.text) {<div class="toast__text">{{ toast.text }}</div>}
          </div>
          <button class="close" type="button" aria-label="Dismiss" (click)="toasts.dismiss(toast.id)"><tutti-icon name="x" size="sm" /></button>
        </div>
      }
    </div>
  `,
})
export class TuttiToastHostComponent {
  protected readonly toasts = inject(TuttiToastService);
  protected readonly icon = TONE_ICON;
  protected readonly routine = computed(() => this.toasts.toasts().filter((t) => t.tone !== 'danger'));
  protected readonly alerts = computed(() => this.toasts.toasts().filter((t) => t.tone === 'danger'));
}
