import { Component, computed, input, InputSignal, model, ModelSignal, Signal } from '@angular/core';
import { RANGE_SLIDER_KEY_STEPS } from '../../constants/range-slider.constant';

@Component({
  selector: 'ui-range-slider',
  imports: [],
  templateUrl: './range-slider.component.html',
  styleUrl: './range-slider.component.css',
})
export class RangeSliderComponent {
  public labels: InputSignal<string[]> = input.required<string[]>();
  public caption: InputSignal<string> = input<string>('');
  public ariaLabel: InputSignal<string> = input<string>('');
  public value: ModelSignal<number> = model<number>(0);

  protected readonly lastIndex: Signal<number> = computed((): number => this.labels().length - 1);

  protected readonly segments: Signal<number[]> = computed((): number[] =>
    Array.from({ length: this.labels().length + 1 }, (_: unknown, index: number): number => index)
  );

  protected readonly trackColumns: Signal<string> = computed(
    (): string => `repeat(${this.labels().length * 2}, minmax(0, 1fr))`
  );

  protected readonly labelColumns: Signal<string> = computed(
    (): string => `repeat(${this.labels().length}, minmax(0, 1fr))`
  );

  protected readonly thumbLeft: Signal<string> = computed(
    (): string => `${((this.value() + 0.5) / this.labels().length) * 100}%`
  );

  protected select(index: number): void {
    this.value.set(Math.min(this.lastIndex(), Math.max(0, index)));
  }

  protected onPointerDown(event: PointerEvent): void {
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    this.selectAt(event);
  }

  protected onPointerMove(event: PointerEvent): void {
    if ((event.currentTarget as HTMLElement).hasPointerCapture(event.pointerId)) {
      this.selectAt(event);
    }
  }

  protected onKeyDown(event: KeyboardEvent): void {
    const step: number | undefined = RANGE_SLIDER_KEY_STEPS[event.key];
    if (step === undefined) {
      return;
    }
    event.preventDefault();
    this.select(this.value() + step);
  }

  private selectAt(event: PointerEvent): void {
    const rect: DOMRect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    this.select(Math.floor(((event.clientX - rect.left) / rect.width) * this.labels().length));
  }
}
