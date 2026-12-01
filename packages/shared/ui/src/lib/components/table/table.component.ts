import { Component, input, InputSignal, output, OutputEmitterRef } from '@angular/core';
import { SortOrder } from '@crepuscule/core';
import { TableSort } from '../../models/table-sort.interface';

@Component({
  selector: 'ui-table',
  imports: [],
  templateUrl: './table.component.html',
  styleUrl: './table.component.css',
})
export class TableComponent {
  public readonly sort: InputSignal<TableSort | null> = input<TableSort | null>(null);
  public readonly sortChange: OutputEmitterRef<TableSort | null> = output<TableSort | null>();

  public toggleSort(key: string): void {
    const current: TableSort | null = this.sort();

    if (current?.key !== key) {
      this.sortChange.emit({ key, order: SortOrder.ASC });
      return;
    }

    this.sortChange.emit(current.order === SortOrder.ASC ? { key, order: SortOrder.DESC } : null);
  }
}
