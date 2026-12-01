import { Directive, input, InputSignal } from '@angular/core';
import { TABLE_CELL_DEFAULT_ALIGN } from '../constants/table.constant';
import { TableCellAlign } from '../models/table-cell.type';

@Directive({
  selector: 'td[uiTableCell]',
  host: {
    class: 'px-6 py-4 align-middle text-sm text-(--text-primary)',
    '[class.text-left]': "align() === 'start'",
    '[class.text-center]': "align() === 'center'",
    '[class.text-right]': "align() === 'end'",
  },
})
export class TableCellDirective {
  public readonly align: InputSignal<TableCellAlign> =
    input<TableCellAlign>(TABLE_CELL_DEFAULT_ALIGN);
}
