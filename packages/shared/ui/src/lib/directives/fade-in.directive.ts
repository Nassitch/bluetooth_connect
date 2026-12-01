import { Directive, input, InputSignal } from '@angular/core';
import { FADE_IN_DURATION_MS } from '../constants/fade-in.constant';
import { FadeInVariant } from '../models/fade-in.type';

@Directive({
  selector: '[uiFadeIn]',
  host: {
    '[class.fade-in-reveal]': "fadeVariant() === 'fade'",
    '[class.fade-up-reveal]': "fadeVariant() === 'up'",
    '[class.fade-down-reveal]': "fadeVariant() === 'down'",
    '[class.fade-blur-reveal]': "fadeVariant() === 'blur'",
    '[style.animation-delay.ms]': 'uiFadeIn()',
    '[style.animation-duration.ms]': 'fadeDuration()',
  },
})
export class FadeInDirective {
  public readonly uiFadeIn: InputSignal<number> = input<number>(0);
  public readonly fadeDuration: InputSignal<number> = input<number>(FADE_IN_DURATION_MS);
  public readonly fadeVariant: InputSignal<FadeInVariant> = input<FadeInVariant>('fade');
}
