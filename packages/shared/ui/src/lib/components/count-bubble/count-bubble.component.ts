import { Component, computed, input, InputSignal, Signal } from '@angular/core';
import { TooltipDirective } from '../../directives/tooltip.directive';
import { CountBubbleItem } from '../../models/count-bubble-item.interface';
import { COUNT_BUBBLE_MAX_STACKED } from '../../constants/count-bubble.constant';

@Component({
  selector: 'ui-count-bubble',
  imports: [TooltipDirective],
  templateUrl: './count-bubble.component.html',
  styleUrl: './count-bubble.component.css',
})
export class CountBubbleComponent {
  public items: InputSignal<CountBubbleItem[]> = input.required<CountBubbleItem[]>();

  protected readonly stacked: Signal<CountBubbleItem[]> = computed((): CountBubbleItem[] =>
    this.items().slice(0, COUNT_BUBBLE_MAX_STACKED)
  );

  protected readonly remaining: Signal<number> = computed(
    (): number => this.items().length - this.stacked().length
  );

  protected readonly tooltip: Signal<string> = computed((): string =>
    this.items()
      .map((item: CountBubbleItem): string => item.label)
      .join(', ')
  );

  protected initial(label: string): string {
    return label.charAt(0).toUpperCase();
  }
}
