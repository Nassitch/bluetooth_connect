import { Directive, input, InputSignal } from '@angular/core';
import { TABLE_CELL_DEFAULT_ALIGN } from '../constants/table.constant';
import { TableCellAlign } from '../models/table-cell.type';

@Directive({
  selector: '[uiTableHeaderCell]',
  host: {
    class:
      'px-6 py-3 align-middle text-sm font-bold text-(--text-secondary) tracking-wider whitespace-nowrap',
    '[class.text-left]': "align() === 'start'",
    '[class.text-center]': "align() === 'center'",
    '[class.text-right]': "align() === 'end'",
  },
})
export class TableHeaderCellDirective {
  public readonly align: InputSignal<TableCellAlign> =
    input<TableCellAlign>(TABLE_CELL_DEFAULT_ALIGN);
}
