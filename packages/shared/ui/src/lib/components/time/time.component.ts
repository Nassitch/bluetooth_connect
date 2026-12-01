import { Component, computed, input, InputSignal, Signal } from '@angular/core';
import { ShortDatePipe } from '../../pipes/short-date.pipe';

@Component({
  selector: 'time[uiTime]',
  imports: [ShortDatePipe],
  templateUrl: './time.component.html',
  styleUrl: './time.component.css',
  host: { '[attr.datetime]': 'isoValue()' },
})
export class TimeComponent {
  public uiTime: InputSignal<string | Date> = input.required<string | Date>();

  protected readonly isoValue: Signal<string> = computed((): string =>
    new Date(this.uiTime()).toISOString()
  );
}
