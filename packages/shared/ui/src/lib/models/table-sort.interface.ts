import { PaginationParams, SortOrder } from '@crepuscule/core';

export interface TableSort {
  key: string;
  order: SortOrder;
}

export type TableAriaSort = 'ascending' | 'descending' | 'none';

export interface TableSortQuery<F extends string> {
  sort?: F;
  order?: SortOrder;
}

export type SortableQuery<F extends string> = PaginationParams & TableSortQuery<F>;
