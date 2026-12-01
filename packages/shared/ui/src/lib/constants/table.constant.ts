import { SortOrder } from '@crepuscule/core';
import { TableCellAlign } from '../models/table-cell.type';
import { TableAriaSort } from '../models/table-sort.interface';

export const TABLE_SORT_ICONS: Record<SortOrder, string> = {
  [SortOrder.ASC]: 'chevron-up',
  [SortOrder.DESC]: 'chevron-down',
};

export const TABLE_UNSORTED_ICON: string = 'chevron-up-down';

export const TABLE_ARIA_SORT: Record<SortOrder, TableAriaSort> = {
  [SortOrder.ASC]: 'ascending',
  [SortOrder.DESC]: 'descending',
};

export const TABLE_UNSORTED_ARIA: TableAriaSort = 'none';

export const TABLE_CELL_DEFAULT_ALIGN: TableCellAlign = 'start';
