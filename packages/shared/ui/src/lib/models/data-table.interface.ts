export interface DataTableColumn<T = unknown> {
  key: string;
  label: string;
  sortable?: boolean;
  filterable?: boolean;
  width?: string;
  align?: 'left' | 'center' | 'right';
  render?: (value: unknown, row: T) => string;
  cellClass?: string | ((row: T) => string);
}

export interface DataTableSort {
  column: string;
  direction: 'asc' | 'desc';
}

export interface DataTableFilter {
  column: string;
  value: string;
}

export interface DataTableConfig {
  selectable?: boolean;
  exportable?: boolean;
  searchable?: boolean;
  pageSizeOptions?: number[];
  defaultPageSize?: number;
  stickyHeader?: boolean;
}

export interface DataTableState<T> {
  data: T[];
  filteredData: T[];
  paginatedData: T[];
  selectedRows: T[];
  sort: DataTableSort | null;
  filters: DataTableFilter[];
  searchTerm: string;
  currentPage: number;
  pageSize: number;
  totalPages: number;
  totalItems: number;
}

export interface DataTableCell {
  readonly value: string;
  readonly classes: string;
}

export interface DataTableRow<T> {
  readonly row: T;
  readonly cells: readonly DataTableCell[];
}

export type DataTableTrackBy<T> = (row: T) => unknown;
