import {
  afterNextRender,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  input,
  InputSignal,
  Signal,
  signal,
  WritableSignal,
} from '@angular/core';
import { REDUCED_MOTION_QUERY, REVEAL_ROOT_MARGIN } from '../animations/animation.constants';
import { VisibilityObserverService } from '../services/visibility-observer.service';

@Directive({
  selector: '[uiReveal]',
  exportAs: 'reveal',
  host: {
    '[style.--reveal-speed]': 'revealSpeed()',
  },
})
export class RevealDirective {
  public uiReveal: InputSignal<boolean> = input<boolean>(true);
  public revealSpeed: InputSignal<number> = input<number>(1);

  private readonly host: ElementRef<HTMLElement> = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef: DestroyRef = inject<DestroyRef>(DestroyRef);
  private readonly visibility: VisibilityObserverService =
    inject<VisibilityObserverService>(VisibilityObserverService);

  private readonly _armed: WritableSignal<boolean> = signal<boolean>(false);
  private readonly _visible: WritableSignal<boolean> = signal<boolean>(false);

  public readonly armed: Signal<boolean> = this._armed.asReadonly();
  public readonly visible: Signal<boolean> = this._visible.asReadonly();

  private stopObserving: (() => void) | null = null;

  constructor() {
    afterNextRender((): void => {
      if (!this.uiReveal() || window.matchMedia(REDUCED_MOTION_QUERY).matches) return;

      this._armed.set(true);
      this.stopObserving = this.visibility.observeOnce(
        this.host.nativeElement,
        (): void => this._visible.set(true),
        REVEAL_ROOT_MARGIN
      );
    });

    this.destroyRef.onDestroy((): void => {
      this.stopObserving?.();
    });
  }
}
