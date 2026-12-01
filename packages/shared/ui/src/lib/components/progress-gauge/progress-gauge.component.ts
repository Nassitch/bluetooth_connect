import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  InputSignal,
  Signal,
  signal,
  untracked,
  WritableSignal,
} from '@angular/core';
import { StepProgress } from '@crepuscule/core';
import { CountUpComponent } from '../count-up/count-up.component';
import { CountUpSpeed, CountUpSpeedConfig } from '../../models/count-up.type';
import { COUNT_UP_SPEEDS } from '../../constants/count-up.constants';
import {
  GAUGE_PATH_LENGTH,
  GAUGE_PERCENT_SCALE,
  GAUGE_SWEEP,
} from '../../constants/progress-gauge.constant';
import { REDUCED_MOTION_QUERY } from '../../animations/animation.constants';
import { VisibilityObserverService } from '../../services/visibility-observer.service';
import { UiLabels } from '../../config/ui-labels.interface';
import { UI_LABELS } from '../../config/ui-labels.token';

@Component({
  selector: 'ui-progress-gauge',
  imports: [CountUpComponent],
  templateUrl: './progress-gauge.component.html',
  styleUrl: './progress-gauge.component.css',
})
export class ProgressGaugeComponent {
  private readonly labels: UiLabels = inject<UiLabels>(UI_LABELS);
  private readonly host: ElementRef<HTMLElement> = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef: DestroyRef = inject<DestroyRef>(DestroyRef);
  private readonly visibility: VisibilityObserverService =
    inject<VisibilityObserverService>(VisibilityObserverService);

  public progress: InputSignal<StepProgress> = input.required<StepProgress>();
  public speed: InputSignal<CountUpSpeed> = input<CountUpSpeed>('fast');

  protected readonly pathLength: number = GAUGE_PATH_LENGTH;

  protected readonly percentScale: number = GAUGE_PERCENT_SCALE;

  protected readonly trackDash: string = `${GAUGE_SWEEP} ${GAUGE_PATH_LENGTH}`;

  private readonly ratio: Signal<number> = computed((): number => {
    const { completed, total }: StepProgress = this.progress();
    return total > 0 ? Math.min(completed / total, 1) : 0;
  });

  private readonly isAnimated: WritableSignal<boolean> = signal<boolean>(false);
  private readonly animatedRatio: WritableSignal<number> = signal<number>(0);

  private readonly displayedRatio: Signal<number> = computed((): number =>
    this.isAnimated() ? this.animatedRatio() : this.ratio()
  );

  protected readonly percent: Signal<number> = computed((): number =>
    Math.round(this.ratio() * GAUGE_PERCENT_SCALE)
  );

  protected readonly valueDash: Signal<string> = computed(
    (): string => `${GAUGE_SWEEP * this.displayedRatio()} ${GAUGE_PATH_LENGTH}`
  );

  protected readonly label: Signal<string> = computed(
    (): string =>
      this.labels.feedback.progress(this.percent(), this.progress().completed, this.progress().total)
  );

  private isVisible: boolean = false;
  private frameId: number | null = null;
  private stopObserving: (() => void) | null = null;

  constructor() {
    effect((): void => {
      const target: number = this.ratio();
      untracked((): void => {
        if (this.isVisible) this._animate(target);
      });
    });

    afterNextRender((): void => {
      if (window.matchMedia(REDUCED_MOTION_QUERY).matches) return;

      this.animatedRatio.set(0);
      this.isAnimated.set(true);
      this.stopObserving = this.visibility.observeOnce(this.host.nativeElement, (): void => {
        this.isVisible = true;
        this._animate(this.ratio());
      });
    });

    this.destroyRef.onDestroy((): void => {
      this._cancelFrame();
      this.stopObserving?.();
    });
  }

  private _animate(to: number): void {
    this._cancelFrame();
    const from: number = this.animatedRatio();
    if (from === to) return;

    const { durationMs, easing }: CountUpSpeedConfig = COUNT_UP_SPEEDS[this.speed()];
    const start: number = performance.now();

    const step = (now: number): void => {
      const progress: number = Math.min((now - start) / durationMs, 1);
      this.animatedRatio.set(from + (to - from) * easing(progress));

      if (progress >= 1) {
        this.frameId = null;
        return;
      }

      this.frameId = requestAnimationFrame(step);
    };

    this.frameId = requestAnimationFrame(step);
  }

  private _cancelFrame(): void {
    if (this.frameId === null) return;

    cancelAnimationFrame(this.frameId);
    this.frameId = null;
  }
}
