import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  InputSignal,
  Signal,
  signal,
  WritableSignal,
} from '@angular/core';
import {
  SpeechBubblePlacement,
  SpeechBubbleShift,
  SpeechBubbleTailAlign,
  SpeechBubblePosition,
} from '../../models/speech-bubble.type';
import {
  SPEECH_BUBBLE_NO_SHIFT,
  SPEECH_BUBBLE_PLACEMENTS,
} from '../../constants/speech-bubble.constant';
import { speechBubbleShift } from '../../utils/speech-bubble-shift.util';

@Component({
  selector: 'ui-speech-bubble',
  templateUrl: './speech-bubble.component.html',
  styleUrl: './speech-bubble.component.css',
  host: {
    class: 'speech-bubble relative block drop-shadow-lg translate-x-(--speech-bubble-shift)',
    '[class]': 'placement().origin',
    '[style.--speech-bubble-shift.px]': 'shift().bubble',
    '[style.--speech-bubble-tail-shift.px]': 'shift().tail',
    'animate.leave': 'speech-bubble-leaving',
  },
})
export class SpeechBubbleComponent {
  private readonly elementRef: ElementRef<HTMLElement> =
    inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef: DestroyRef = inject<DestroyRef>(DestroyRef);

  public position: InputSignal<SpeechBubblePosition> = input<SpeechBubblePosition>('below');
  public tailAlign: InputSignal<SpeechBubbleTailAlign> = input<SpeechBubbleTailAlign>('end');

  protected readonly placement: Signal<SpeechBubblePlacement> = computed(
    (): SpeechBubblePlacement => SPEECH_BUBBLE_PLACEMENTS[this.position()][this.tailAlign()]
  );

  protected readonly shift: WritableSignal<SpeechBubbleShift> =
    signal<SpeechBubbleShift>(SPEECH_BUBBLE_NO_SHIFT);

  constructor() {
    afterNextRender((): void => {
      const measure = (): void => this.measureShift();
      window.addEventListener('resize', measure, { passive: true });
      this.destroyRef.onDestroy((): void => window.removeEventListener('resize', measure));
      measure();
      if (typeof ResizeObserver === 'undefined') {
        return;
      }
      const observer: ResizeObserver = new ResizeObserver(measure);
      observer.observe(this.elementRef.nativeElement);
      this.destroyRef.onDestroy((): void => observer.disconnect());
    });
  }

  private measureShift(): void {
    const host: HTMLElement = this.elementRef.nativeElement;
    const offsetParent: Element | null = host.offsetParent;
    const parentLeft: number =
      offsetParent instanceof HTMLElement ? offsetParent.getBoundingClientRect().left : 0;
    this.shift.set(
      speechBubbleShift(
        parentLeft + host.offsetLeft,
        host.offsetWidth,
        document.documentElement.clientWidth,
        this.tailAlign()
      )
    );
  }
}
