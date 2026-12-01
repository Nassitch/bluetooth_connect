import { inject, Pipe, PipeTransform } from '@angular/core';
import { UiLabels } from '../config/ui-labels.interface';
import { UI_LABELS } from '../config/ui-labels.token';

@Pipe({
  name: 'fullDateTime',
  pure: true,
})
export class FullDateTimePipe implements PipeTransform {
  private readonly labels: UiLabels = inject<UiLabels>(UI_LABELS);

  transform(value: string | Date | null | undefined): string {
    if (!value) {
      return '';
    }

    try {
      const date: Date = new Date(value);

      if (isNaN(date.getTime())) {
        return '';
      }

      const day: number = date.getDate();
      const month: string = this.labels.date.monthNamesLong[date.getMonth()];
      const year: number = date.getFullYear();
      const hours: string = date.getHours().toString().padStart(2, '0');
      const minutes: string = date.getMinutes().toString().padStart(2, '0');

      return this.labels.date.dateTime(day, month, year, `${hours}h${minutes}`);
    } catch {
      return '';
    }
  }
}
