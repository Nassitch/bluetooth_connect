import {
  Component,
  ElementRef,
  InputSignal,
  Signal,
  afterRenderEffect,
  input,
  viewChild,
} from '@angular/core';

@Component({
  selector: 'ui-slide-track',
  imports: [],
  templateUrl: './slide-track.component.html',
  styleUrl: './slide-track.component.css',
  host: { class: 'block w-full overflow-hidden' },
})
export class SlideTrackComponent {
  public index: InputSignal<number> = input.required<number>();

  private readonly track: Signal<ElementRef<HTMLElement>> =
    viewChild.required<ElementRef<HTMLElement>>('track');

  constructor() {
    afterRenderEffect((): void => {
      const activeIndex: number = this.index();
      Array.from(this.track().nativeElement.children).forEach(
        (panel: Element, panelIndex: number): void => {
          (panel as HTMLElement).inert = panelIndex !== activeIndex;
        }
      );
    });
  }
}
