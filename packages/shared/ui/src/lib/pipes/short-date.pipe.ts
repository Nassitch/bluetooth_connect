import { Pipe, PipeTransform } from '@angular/core';
import { DateUtil } from '@crepuscule/core';

@Pipe({
  name: 'shortDate',
})
export class ShortDatePipe implements PipeTransform {
  transform(value: string | Date | null | undefined): string {
    if (!value) {
      return '';
    }

    const date: Date = new Date(value);

    return isNaN(date.getTime()) ? '' : DateUtil.formatDateTime(date);
  }
}
