import { Component, computed, input, InputSignal, Signal } from '@angular/core';
import { CountUpComponent } from '../count-up/count-up.component';
import { IconComponent } from '../icon/icon.component';
import { InfoTooltipComponent } from '../info-tooltip/info-tooltip.component';

@Component({
  selector: 'ui-key-figure',
  imports: [CountUpComponent, IconComponent, InfoTooltipComponent],
  templateUrl: './key-figure.component.html',
  styleUrl: './key-figure.component.css',
  host: {
    class: 'flex flex-col justify-between items-center gap-2',
  },
})
export class KeyFigureComponent {
  public readonly label: InputSignal<string> = input.required<string>();
  public readonly value: InputSignal<string | number> = input.required<string | number>();
  public readonly info: InputSignal<string | null> = input<string | null>(null);
  public readonly highlighted: InputSignal<boolean> = input<boolean>(false);
  public readonly icon: InputSignal<string | null> = input<string | null>(null);

  protected readonly numericValue: Signal<{ value: number } | null> = computed(
    (): { value: number } | null => {
      const value: string | number = this.value();
      return typeof value === 'number' ? { value } : null;
    }
  );
}
