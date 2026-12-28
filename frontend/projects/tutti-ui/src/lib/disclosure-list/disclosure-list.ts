import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { TuttiPaginationComponent } from '../navigation/navigation';

export interface TuttiDisclosureFilterOption {
  id: string;
  label: string;
}

/**
 * Bordered progressive-disclosure list card with filter pills, header action slot,
 * hairline list body, and 5-per-page pagination footer (L2-047, L2-048).
 */
@Component({
  selector: 'tutti-disclosure-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TuttiPaginationComponent],
  template: `
    <section class="hq-dueq-card" [attr.aria-label]="ariaLabel()">
      @if (filters().length > 0 || showHeader()) {
        <div class="hq-dueq-card__head">
          <div class="cluster">
            <ng-content select="[listTitle]" />
            @if (filters().length > 0) {
              <div class="hq-dueq-filters" role="group" [attr.aria-label]="filterLabel() || ariaLabel()">
                @for (f of filters(); track f.id) {
                  <button
                    class="hq-dueq-filter"
                    type="button"
                    [attr.aria-pressed]="selectedFilter() === f.id"
                    (click)="onFilter(f.id)"
                  >
                    {{ f.label }}
                  </button>
                }
              </div>
            }
          </div>
          <div class="cluster">
            <ng-content select="[listActions]" />
          </div>
        </div>
      }

      <div class="hq-dueq-list">
        <ng-content />
      </div>

      @if (totalItems() > 0 && showPager()) {
        <div class="hq-dueq-pager">
          <span class="mono text-caption text-muted">{{ rangeLabel() }}</span>
          <tutti-pagination
            [label]="ariaLabel() + ' pagination'"
            [page]="page()"
            [totalPages]="totalPages()"
            (pageChange)="pageChange.emit($event)"
          />
        </div>
      }
    </section>
  `,
})
export class TuttiDisclosureListComponent {
  readonly ariaLabel = input.required<string>();
  readonly filterLabel = input('');
  readonly filters = input<TuttiDisclosureFilterOption[]>([]);
  readonly selectedFilter = input('all');
  readonly totalItems = input(0);
  readonly page = input(1);
  readonly pageSize = input(5);
  readonly showHeader = input(false);
  readonly showPager = input(true);
  readonly filterChange = output<string>();
  readonly pageChange = output<number>();

  protected readonly totalPages = computed(() => Math.max(1, Math.ceil(this.totalItems() / Math.max(1, this.pageSize()))));
  protected readonly rangeLabel = computed(() => {
    const total = this.totalItems();
    if (total === 0) return '0 of 0';
    const size = Math.max(1, this.pageSize());
    const start = (Math.max(1, this.page()) - 1) * size + 1;
    const end = Math.min(total, start + size - 1);
    return `${start}–${end} of ${total}`;
  });

  protected onFilter(id: string): void {
    this.filterChange.emit(id);
  }
}
