import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

export interface TuttiListItem {
  id: string;
  label: string;
  meta?: string;
  selected?: boolean;
}

/**
 * Accessible list surface using the design system `.list` classes (L2-003, L2-038).
 */
@Component({
  selector: 'tutti-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ul class="list" [attr.aria-label]="label()">
      @for (item of items(); track item.id) {
        <li class="list__item" [attr.aria-selected]="item.selected ? 'true' : null"
            [attr.data-state]="item.selected ? 'selected' : null">
          <span>{{ item.label }}</span>
          @if (item.meta) {<span class="mono text-muted">{{ item.meta }}</span>}
        </li>
      }
    </ul>
  `,
})
export class TuttiListComponent {
  readonly label = input.required<string>();
  readonly items = input.required<TuttiListItem[]>();
}

export interface TuttiDescriptionItem {
  term: string;
  value: string;
}

/**
 * Key-value description list using the design system `.dl` classes (L2-003, L2-038).
 */
@Component({
  selector: 'tutti-description-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <dl class="dl">
      @for (row of items(); track row.term) {
        <div class="dl__row">
          <dt>{{ row.term }}</dt>
          <dd>{{ row.value }}</dd>
        </div>
      }
    </dl>
  `,
})
export class TuttiDescriptionListComponent {
  readonly items = input.required<TuttiDescriptionItem[]>();
}

export interface TuttiTableColumn {
  key: string;
  label: string;
  mono?: boolean;
}

/**
 * Responsive data table using the design system `.table-wrap` / `.table` classes (L2-030, L2-038).
 */
@Component({
  selector: 'tutti-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="table-wrap">
      <table [class]="dense() ? 'table table--dense' : 'table'">
        @if (caption()) {<caption>{{ caption() }}</caption>}
        <thead>
          <tr>
            @for (col of columns(); track col.key) {
              <th scope="col">{{ col.label }}</th>
            }
          </tr>
        </thead>
        <tbody>
          @for (row of rows(); track $index) {
            <tr [attr.aria-selected]="selectedIndex() === $index ? 'true' : null"
                (click)="rowSelected.emit($index)">
              @for (col of columns(); track col.key) {
                <td [class.mono]="col.mono">{{ row[col.key] }}</td>
              }
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
})
export class TuttiTableComponent {
  readonly columns = input.required<TuttiTableColumn[]>();
  readonly rows = input.required<Record<string, string | number | null | undefined>[]>();
  readonly caption = input('');
  readonly dense = input(false);
  readonly selectedIndex = input<number | null>(null);
  readonly rowSelected = output<number>();
}
