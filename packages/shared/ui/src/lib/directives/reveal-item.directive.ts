import { Directive, inject, input, InputSignal } from '@angular/core';
import { RevealDirective } from './reveal.directive';
import { STAGGER_STEP_MS } from '../animations/animation.constants';

@Directive({
  selector: '[uiRevealItem]',
  host: {
    '[class.card-slide-in-up]': 'reveal.armed()',
    '[style.animation-delay.ms]': '(uiRevealItem() * staggerStepMs) / reveal.revealSpeed()',
    '[style.animation-play-state]': "reveal.visible() ? 'running' : 'paused'",
  },
})
export class RevealItemDirective {
  public uiRevealItem: InputSignal<number> = input.required<number>();

  protected readonly reveal: RevealDirective = inject<RevealDirective>(RevealDirective);
  protected readonly staggerStepMs: number = STAGGER_STEP_MS;
}
