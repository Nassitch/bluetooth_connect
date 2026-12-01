import {
  Component,
  input,
  signal,
  computed,
  effect,
  inject,
  InputSignal,
  Signal,
  WritableSignal,
} from '@angular/core';

import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import {
  DataTableCell,
  DataTableColumn,
  DataTableSort,
  DataTableFilter,
  DataTableConfig,
  DataTableRow,
  DataTableTrackBy,
} from '../../models/data-table.interface';
import { TableAriaSort } from '../../models/table-sort.interface';
import { TABLE_ARIA_SORT, TABLE_UNSORTED_ARIA } from '../../constants/table.constant';
import { ExportService } from '../../services/export.service';
import { PaginationComponent } from '../pagination/pagination.component';
import { PaginationMeta, PaginationUtil, SortOrder } from '@crepuscule/core';
import { InputComponent } from '../input/input.component';
import { ButtonComponent } from '../button/button.component';
import { IconComponent } from '../icon/icon.component';
import { CheckBoxComponent } from '../check-box/check-box.component';
import { UiLabels } from '../../config/ui-labels.interface';
import { UI_LABELS } from '../../config/ui-labels.token';

@Component({
  selector: 'ui-data-table',
  imports: [
    FormsModule,
    PaginationComponent,
    InputComponent,
    ReactiveFormsModule,
    ButtonComponent,
    IconComponent,
    CheckBoxComponent,
  ],
  templateUrl: './data-table.component.html',
  styleUrl: './data-table.component.css',
})
export class DataTableComponent<T extends Record<string, unknown>> {
  protected readonly labels: UiLabels = inject<UiLabels>(UI_LABELS);

  private exportService: ExportService = inject<ExportService>(ExportService);

  public readonly Math: Math = Math;

  public data: InputSignal<T[]> = input.required<T[]>();
  public columns: InputSignal<DataTableColumn<T>[]> = input.required<DataTableColumn<T>[]>();
  public config: InputSignal<DataTableConfig> = input<DataTableConfig>({
    selectable: true,
    exportable: true,
    searchable: true,
    pageSizeOptions: [10, 25, 50, 100],
    defaultPageSize: 10,
    stickyHeader: false,
  });
  public trackBy: InputSignal<DataTableTrackBy<T>> = input<DataTableTrackBy<T>>(
    (row: T): unknown => row
  );

  private _sort: WritableSignal<DataTableSort | null> = signal<DataTableSort | null>(null);
  private _filters: WritableSignal<DataTableFilter[]> = signal<DataTableFilter[]>([]);
  private _searchTerm: WritableSignal<string> = signal<string>('');
  private _selectedRows: WritableSignal<T[]> = signal<T[]>([]);
  private _currentPage: WritableSignal<number> = signal<number>(1);
  private _pageSize: WritableSignal<number> = signal<number>(this.config().defaultPageSize ?? 10);

  public readonly sort: Signal<DataTableSort | null> = this._sort.asReadonly();
  public readonly filters: Signal<DataTableFilter[] | null> = this._filters.asReadonly();
  public readonly searchTerm: Signal<string | null> = this._searchTerm.asReadonly();
  public readonly selectedRows: Signal<T[]> = this._selectedRows.asReadonly();
  public readonly currentPage: Signal<number> = this._currentPage.asReadonly();
  public readonly pageSize: Signal<number> = this._pageSize.asReadonly();

  public filteredData: Signal<T[]> = computed((): T[] => {
    let result: T[] = [...this.data()];

    if (this._searchTerm()) {
      const term: string = this._searchTerm().toLowerCase();
      result = result.filter((row: T): boolean =>
        this.columns().some((col: DataTableColumn<T>): boolean => {
          const value: string = String(row[col.key] ?? '').toLowerCase();
          return value.includes(term);
        })
      );
    }

    this._filters().forEach((filter: DataTableFilter): void => {
      if (filter.value) {
        result = result.filter((row: T): boolean => {
          const value: string = String(row[filter.column] ?? '').toLowerCase();
          return value.includes(filter.value.toLowerCase());
        });
      }
    });

    if (this._sort()) {
      const sortConfig: DataTableSort = this._sort()!;
      result.sort((a: T, b: T): number => {
        const aVal: unknown = a[sortConfig.column];
        const bVal: unknown = b[sortConfig.column];
        const modifier: 1 | -1 = sortConfig.direction === 'asc' ? 1 : -1;

        if (aVal === null || aVal === undefined) return 1 * modifier;
        if (bVal === null || bVal === undefined) return -1 * modifier;

        if (typeof aVal === 'string' && typeof bVal === 'string') {
          return aVal.localeCompare(bVal) * modifier;
        }

        return (aVal < bVal ? -1 : aVal > bVal ? 1 : 0) * modifier;
      });
    }

    return result;
  });

  public totalItems: Signal<number> = computed((): number => this.filteredData().length);

  public paginationMeta: Signal<PaginationMeta> = computed<PaginationMeta>((): PaginationMeta =>
    PaginationUtil.meta(this.totalItems(), {
      page: this._currentPage(),
      limit: this._pageSize(),
    })
  );

  public totalPages: Signal<number> = computed((): number => this.paginationMeta().totalPages);

  public paginatedData: Signal<T[]> = computed((): T[] => {
    const start: number = PaginationUtil.skip({
      page: this._currentPage(),
      limit: this._pageSize(),
    });
    const end: number = start + this._pageSize();
    return this.filteredData().slice(start, end);
  });

  public readonly selectedSet: Signal<ReadonlySet<T>> = computed(
    (): ReadonlySet<T> => new Set<T>(this._selectedRows())
  );

  protected readonly rows: Signal<DataTableRow<T>[]> = computed((): DataTableRow<T>[] => {
    const columns: DataTableColumn<T>[] = this.columns();
    return this.paginatedData().map(
      (row: T): DataTableRow<T> => ({
        row,
        cells: columns.map(
          (column: DataTableColumn<T>): DataTableCell => ({
            value: this.getCellValue(row, column),
            classes: `px-4 py-3 text-${column.align || 'left'} text-sm text-(--text-primary) ${this.getCellClass(row, column)}`,
          })
        ),
      })
    );
  });

  protected readonly ariaSorts: Signal<ReadonlyMap<string, TableAriaSort>> = computed(
    (): ReadonlyMap<string, TableAriaSort> => {
      const sort: DataTableSort | null = this._sort();
      return new Map<string, TableAriaSort>(
        this.columns().map((column: DataTableColumn<T>): [string, TableAriaSort] => [
          column.key,
          sort?.column !== column.key
            ? TABLE_UNSORTED_ARIA
            : TABLE_ARIA_SORT[sort.direction === 'asc' ? SortOrder.ASC : SortOrder.DESC],
        ])
      );
    }
  );

  public allSelected: Signal<boolean> = computed((): boolean => {
    const paginated: T[] = this.paginatedData();
    const selected: ReadonlySet<T> = this.selectedSet();
    return paginated.length > 0 && paginated.every((row: T): boolean => selected.has(row));
  });

  public someSelected: Signal<boolean> = computed((): boolean => {
    const selected: T[] = this._selectedRows();
    return selected.length > 0 && !this.allSelected();
  });

  protected searchControl: FormControl<string | null> = new FormControl<string | null>('');

  constructor() {
    effect((): void => {
      if (this._currentPage() > this.totalPages() && this.totalPages() > 0) {
        this._currentPage.set(1);
      }
    });
  }

  public toggleSort(columnKey: string): void {
    const currentSort: DataTableSort | null = this._sort();
    if (currentSort?.column === columnKey) {
      if (currentSort.direction === 'asc') {
        this._sort.set({ column: columnKey, direction: 'desc' });
      } else {
        this._sort.set(null);
      }
    } else {
      this._sort.set({ column: columnKey, direction: 'asc' });
    }
  }

  public onSearch(term: string): void {
    this._searchTerm.set(term);
    this._currentPage.set(1);
  }

  public onFilter(columnKey: string, value: string): void {
    const currentFilters: DataTableFilter[] = this._filters();
    const existingFilter: DataTableFilter | undefined = currentFilters.find(
      (f: DataTableFilter): boolean => f.column === columnKey
    );

    if (existingFilter) {
      if (value) {
        this._filters.set(
          currentFilters.map((f: DataTableFilter): DataTableFilter =>
            f.column === columnKey ? { ...f, value } : f
          )
        );
      } else {
        this._filters.set(
          currentFilters.filter((f: DataTableFilter): boolean => f.column !== columnKey)
        );
      }
    } else if (value) {
      this._filters.set([...currentFilters, { column: columnKey, value }]);
    }

    this._currentPage.set(1);
  }

  public toggleRowSelection(row: T): void {
    const selected: T[] = this._selectedRows();
    if (this.selectedSet().has(row)) {
      this._selectedRows.set(selected.filter((r: T): boolean => r !== row));
    } else {
      this._selectedRows.set([...selected, row]);
    }
  }

  public toggleAllSelection(): void {
    if (this.allSelected()) {
      const paginated: ReadonlySet<T> = new Set<T>(this.paginatedData());
      this._selectedRows.set(
        this._selectedRows().filter((row: T): boolean => !paginated.has(row))
      );
    } else {
      const selected: ReadonlySet<T> = this.selectedSet();
      this._selectedRows.set([
        ...this._selectedRows(),
        ...this.paginatedData().filter((row: T): boolean => !selected.has(row)),
      ]);
    }
  }

  public onPageChange(page: number): void {
    this._currentPage.set(page);
  }

  public onPageSizeChange(size: number): void {
    this._pageSize.set(size);
    this._currentPage.set(1);
  }

  public exportToCSV(): void {
    const dataToExport: T[] =
      this._selectedRows().length > 0 ? this._selectedRows() : this.filteredData();
    this.exportService.exportToCSV(dataToExport, this.columns(), 'export');
  }

  public exportToExcel(): void {
    const dataToExport: T[] =
      this._selectedRows().length > 0 ? this._selectedRows() : this.filteredData();
    this.exportService.exportToExcel(dataToExport, this.columns(), 'export');
  }

  public getCellValue(row: T, column: DataTableColumn<T>): string {
    const value: unknown = row[column.key];
    if (column.render) {
      return column.render(value, row);
    }
    return String(value ?? '');
  }

  public getCellClass(row: T, column: DataTableColumn<T>): string {
    if (typeof column.cellClass === 'function') {
      return column.cellClass(row);
    }
    return column.cellClass ?? '';
  }

  public clearSelection(): void {
    this._selectedRows.set([]);
  }
}
