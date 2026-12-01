import { Component, computed, inject, input, InputSignal, Signal } from '@angular/core';
import { SortOrder } from '@crepuscule/core';
import {
  TABLE_ARIA_SORT,
  TABLE_SORT_ICONS,
  TABLE_UNSORTED_ARIA,
  TABLE_UNSORTED_ICON,
} from '../../constants/table.constant';
import { TableAriaSort, TableSort } from '../../models/table-sort.interface';
import { IconComponent } from '../icon/icon.component';
import { TableComponent } from '../table/table.component';

@Component({
  selector: 'th[uiTableSortHeader]',
  imports: [IconComponent],
  templateUrl: './table-sort-header.component.html',
  styleUrl: './table-sort-header.component.css',
  host: {
    '[attr.aria-sort]': 'ariaSort()',
  },
})
export class TableSortHeaderComponent {
  private readonly table: TableComponent = inject<TableComponent>(TableComponent);

  public readonly key: InputSignal<string> = input.required<string>({
    alias: 'uiTableSortHeader',
  });

  protected readonly order: Signal<SortOrder | null> = computed((): SortOrder | null => {
    const sort: TableSort | null = this.table.sort();
    return sort?.key === this.key() ? sort.order : null;
  });

  protected readonly iconName: Signal<string> = computed((): string => {
    const order: SortOrder | null = this.order();
    return order ? TABLE_SORT_ICONS[order] : TABLE_UNSORTED_ICON;
  });

  protected readonly ariaSort: Signal<TableAriaSort> = computed((): TableAriaSort => {
    const order: SortOrder | null = this.order();
    return order ? TABLE_ARIA_SORT[order] : TABLE_UNSORTED_ARIA;
  });

  protected toggle(): void {
    this.table.toggleSort(this.key());
  }
}
