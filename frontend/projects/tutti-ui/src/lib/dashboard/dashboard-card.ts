import { ChangeDetectionStrategy, Component, computed, input, output, viewChild } from '@angular/core';
import { TuttiIconComponent } from '../icon/icon';
import { TuttiMenuItem, TuttiOverflowMenuComponent } from '../overlay/overlay';

/**
 * Dashboard card shell (L2-011, L2-013, L2-014): title (or inline title input), quiet `...`
 * menu with Edit/Delete, and — in Edit mode — dashed border, drag grip and a right-edge
 * resize separator. Reorder/resize mechanics are delegated to the host through events.
 */
@Component({
  selector: 'tutti-dashboard-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TuttiIconComponent, TuttiOverflowMenuComponent],
  host: {
    '[class]': "'hq-card hq-span-' + colSpan()",
    '[class.hq-card--edit]': 'editMode()',
    '[class.hq-card--active-drag]': 'highlighted()',
    '[attr.role]': "'region'",
    '[attr.aria-label]': 'title()',
    '[attr.draggable]': "editMode() && !editingTitle() ? 'true' : null",
    '[attr.data-card-id]': 'cardId()',
    '[attr.data-col-span]': 'colSpan()',
  },
  template: `
    <div class="hq-card__head">
      <div class="hq-card__title-wrap">
        @if (editMode()) {
          <span class="hq-drag-handle" aria-hidden="true"><tutti-icon name="grip" size="sm" /></span>
        }
        @if (editingTitle()) {
          <div class="field tutti-card-title-field">
            <label class="visually-hidden" [for]="'card-title-' + cardId()">Card title</label>
            <input class="input input--sm" [id]="'card-title-' + cardId()" type="text" maxlength="80" [value]="draftTitle()"
                   [attr.aria-invalid]="titleError() ? 'true' : null" [attr.aria-describedby]="titleError() ? 'card-title-err-' + cardId() : null"
                   (input)="titleInput.emit($any($event.target).value)" (keydown.enter)="titleCommit.emit()"
                   (keydown.escape)="titleCancel.emit()" (blur)="titleCommit.emit()" data-autofocus />
            @if (titleError()) {<span class="field__error" [id]="'card-title-err-' + cardId()">{{ titleError() }}</span>}
          </div>
        } @else {
          <h2 class="hq-card__title truncate">{{ title() }}</h2>
        }
      </div>
      <tutti-overflow-menu [label]="title() + ' menu'" [menuLabel]="title() + ' actions'" [items]="menuItems"
                           triggerClass="hq-card__menu-btn" (selected)="menuSelected.emit($any($event.id))" />
    </div>
    <div class="hq-card__body"><ng-content /></div>
    @if (editMode()) {
      <span class="hq-resize-handle" role="separator" aria-orientation="vertical" tabindex="0"
            [attr.aria-label]="'Resize ' + title()" [attr.aria-valuenow]="colSpan()" aria-valuemin="3" aria-valuemax="12"
            (pointerdown)="resizeStart.emit($event)" (keydown)="onResizeKey($event)"></span>
    }
  `,
  styles: `
    :host[draggable='true'] { cursor: grab; }
    .tutti-card-title-field { flex: 1; min-width: 0; }
  `,
})
export class TuttiDashboardCardComponent {
  readonly cardId = input.required<string>();
  readonly title = input.required<string>();
  readonly colSpan = input(6);
  readonly editMode = input(false);
  readonly editingTitle = input(false);
  readonly draftTitle = input('');
  readonly titleError = input('');
  readonly highlighted = input(false);
  readonly menuSelected = output<'edit' | 'delete'>();
  readonly titleInput = output<string>();
  readonly titleCommit = output<void>();
  readonly titleCancel = output<void>();
  readonly resizeStart = output<PointerEvent>();
  /** Keyboard resize: emits the requested span (clamped by the host). */
  readonly resizeBy = output<number>();
  private readonly menu = viewChild(TuttiOverflowMenuComponent);

  /** Close this card's overflow menu if it is open (e.g. when returning to Live mode). */
  closeMenu(): void {
    this.menu()?.open.set(false);
  }

  protected readonly menuItems: TuttiMenuItem[] = [
    { id: 'edit', label: 'Edit', icon: 'edit' },
    { id: 'delete', label: 'Delete', icon: 'trash', danger: true },
  ];

  protected onResizeKey(event: KeyboardEvent): void {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      this.resizeBy.emit(event.key === 'ArrowRight' ? 1 : -1);
    }
  }
}

/** 12 quiet, unnumbered background guide columns for Edit mode (L2-003, L2-011). */
@Component({
  selector: 'tutti-grid-guides',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'hq-grid-guides', 'aria-hidden': 'true', 'data-testid': 'grid-guides' },
  template: `@for (c of cols; track $index) {<div class="hq-grid-guides__col"></div>}`,
})
export class TuttiGridGuidesComponent {
  protected readonly cols = Array.from({ length: 12 });
}

/** Clamp a column span to the inclusive range [3, 12] (L2-014). */
export function clampColSpan(span: number): number {
  return Math.max(3, Math.min(12, Math.round(span)));
}

export interface TuttiSegmentItem {
  id: string;
  label: string;
  starred?: boolean;
}

/** Segmented tab strip (named dashboards) with Signal star for the default item (L2-008). */
@Component({
  selector: 'tutti-segment-tabs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TuttiIconComponent],
  template: `
    <div class="hq-segment">
      <div class="hq-segment__tabs" role="tablist" [attr.aria-label]="label()" (keydown)="onKey($event)">
        @for (item of items(); track item.id) {
          <button class="hq-segment__item" type="button" role="tab" [attr.aria-selected]="item.id === selectedId()"
                  [attr.tabindex]="item.id === selectedId() ? 0 : -1" [attr.data-id]="item.id" (click)="select.emit(item.id)">
            @if (item.starred) {
              <svg class="hq-star" aria-hidden="true" viewBox="0 0 24 24"><path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21 7 14.2 2 9.3l6.9-1z" /></svg>
              <span class="visually-hidden">Default:</span>
            }
            <span>{{ item.label }}</span>
          </button>
        }
      </div>
      @if (addLabel()) {
        <button class="hq-segment__item" type="button" [attr.aria-label]="addLabel()" (click)="add.emit()"><tutti-icon name="plus" size="sm" /></button>
      }
    </div>
  `,
})
export class TuttiSegmentTabsComponent {
  readonly label = input.required<string>();
  readonly items = input.required<TuttiSegmentItem[]>();
  readonly selectedId = input<string | null>(null);
  readonly addLabel = input('');
  readonly select = output<string>();
  readonly add = output<void>();

  protected onKey(event: KeyboardEvent): void {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    const list = this.items();
    const idx = list.findIndex((i) => i.id === this.selectedId());
    const next = list[(idx + (event.key === 'ArrowRight' ? 1 : -1) + list.length) % list.length];
    if (!next) return;
    event.preventDefault();
    this.select.emit(next.id);
    const host = (event.currentTarget as HTMLElement).querySelector<HTMLElement>(`[data-id="${next.id}"]`);
    setTimeout(() => host?.focus());
  }
}

/** Two-state segmented toggle (Live / Edit). */
@Component({
  selector: 'tutti-mode-toggle',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="hq-segment" role="group" [attr.aria-label]="label()">
      <button class="hq-segment__item" type="button" [attr.aria-pressed]="!on()" (click)="changed.emit(false)">{{ offLabel() }}</button>
      <button class="hq-segment__item hq-segment__item--accent" type="button" [attr.aria-pressed]="on()" (click)="changed.emit(true)">{{ onLabel() }}</button>
    </div>
  `,
})
export class TuttiModeToggleComponent {
  readonly label = input.required<string>();
  readonly offLabel = input('Live');
  readonly onLabel = input('Edit');
  readonly on = input(false);
  readonly changed = output<boolean>();
  protected readonly _ = computed(() => this.on());
}
