import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { TuttiIconComponent, TuttiIconName } from '../icon/icon';

export interface TuttiTabItem {
  id: string;
  label: string;
  icon?: TuttiIconName;
  disabled?: boolean;
}

/**
 * Accessible horizontal tab bar (underline or pill variant) using the design system
 * `.tabs` classes (L2-005, L2-038). Supports ArrowLeft/ArrowRight roving focus.
 */
@Component({
  selector: 'tutti-tabs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TuttiIconComponent],
  template: `
    <div [class]="rootClass()">
      <div class="tabs__list" role="tablist" [attr.aria-label]="label()" (keydown)="onKey($event)">
        @for (tab of items(); track tab.id) {
          <button class="tabs__tab" type="button" role="tab" [attr.aria-selected]="tab.id === selectedId()"
                  [attr.tabindex]="tab.id === selectedId() ? 0 : -1" [disabled]="tab.disabled ?? false"
                  [attr.data-tab-id]="tab.id" (click)="select.emit(tab.id)">
            @if (tab.icon) {<tutti-icon [name]="tab.icon" size="sm" />}
            <span>{{ tab.label }}</span>
          </button>
        }
      </div>
      <div class="tabs__panel" role="tabpanel">
        <ng-content />
      </div>
    </div>
  `,
})
export class TuttiTabsComponent {
  readonly label = input.required<string>();
  readonly items = input.required<TuttiTabItem[]>();
  readonly selectedId = input<string | null>(null);
  readonly variant = input<'underline' | 'pill'>('underline');
  readonly size = input<'md' | 'sm'>('md');
  readonly select = output<string>();

  protected readonly rootClass = computed(() => {
    const classes = ['tabs'];
    if (this.variant() === 'pill') classes.push('tabs--pill');
    if (this.size() === 'sm') classes.push('tabs--sm');
    return classes.join(' ');
  });

  protected onKey(event: KeyboardEvent): void {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    const enabled = this.items().filter((i) => !i.disabled);
    if (!enabled.length) return;
    const idx = enabled.findIndex((i) => i.id === this.selectedId());
    const delta = event.key === 'ArrowRight' ? 1 : -1;
    const next = enabled[(idx + delta + enabled.length) % enabled.length];
    if (!next) return;
    event.preventDefault();
    this.select.emit(next.id);
    const btn = (event.currentTarget as HTMLElement).querySelector<HTMLButtonElement>(`[data-tab-id="${next.id}"]`);
    setTimeout(() => btn?.focus());
  }
}

/**
 * Accessible pagination bar using the design system `.pagination` classes (L2-038).
 */
@Component({
  selector: 'tutti-pagination',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TuttiIconComponent],
  template: `
    <nav [attr.aria-label]="label()">
      <ul class="pagination">
        <li>
          <button class="pagination__item" type="button" aria-label="Previous page"
                  [disabled]="page() <= 1" [attr.aria-disabled]="page() <= 1 ? 'true' : null"
                  (click)="go(page() - 1)">
            <tutti-icon name="chevron-right" size="sm" class="tutti-prev-icon" />
          </button>
        </li>
        @for (p of pages(); track p) {
          <li>
            <button class="pagination__item" type="button" [attr.aria-current]="p === page() ? 'page' : null"
                    [attr.aria-label]="'Page ' + p" (click)="go(p)">{{ p }}</button>
          </li>
        }
        <li>
          <button class="pagination__item" type="button" aria-label="Next page"
                  [disabled]="page() >= totalPages()" [attr.aria-disabled]="page() >= totalPages() ? 'true' : null"
                  (click)="go(page() + 1)">
            <tutti-icon name="chevron-right" size="sm" />
          </button>
        </li>
      </ul>
    </nav>
  `,
  styles: `.tutti-prev-icon { display: inline-flex; transform: rotate(180deg); }`,
})
export class TuttiPaginationComponent {
  readonly label = input('Pagination');
  readonly page = input(1);
  readonly totalPages = input(1);
  readonly pageChange = output<number>();

  protected readonly pages = computed(() => {
    const count = Math.max(1, Math.floor(this.totalPages()));
    return Array.from({ length: count }, (_, i) => i + 1);
  });

  protected go(target: number): void {
    const clamped = Math.max(1, Math.min(this.totalPages(), target));
    if (clamped !== this.page()) this.pageChange.emit(clamped);
  }
}
