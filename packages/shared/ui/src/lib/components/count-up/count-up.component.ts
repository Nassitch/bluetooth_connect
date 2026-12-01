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
import {
  CountUpAnimation,
  CountUpFormat,
  CountUpPart,
  CountUpScope,
  CountUpSlot,
  CountUpSpeed,
  CountUpSpeedConfig,
} from '../../models/count-up.type';
import {
  COUNT_UP_FORMAT_OPTIONS,
  COUNT_UP_LOCALE,
  COUNT_UP_MAX_STEPS,
  COUNT_UP_ROLL_DIGITS,
  COUNT_UP_SPEEDS,
} from '../../constants/count-up.constants';
import { REDUCED_MOTION_QUERY } from '../../animations/animation.constants';
import { VisibilityObserverService } from '../../services/visibility-observer.service';

@Component({
  imports: [],
  selector: 'ui-count-up',
  templateUrl: './count-up.component.html',
  styleUrl: './count-up.component.css',
  host: { class: 'whitespace-nowrap tabular-nums' },
})
export class CountUpComponent {
  public readonly value: InputSignal<number> = input.required<number>();
  public readonly format: InputSignal<CountUpFormat> = input<CountUpFormat>('number');
  public readonly decimals: InputSignal<number> = input<number>(0);
  public readonly speed: InputSignal<CountUpSpeed> = input<CountUpSpeed>('fast');
  public readonly duration: InputSignal<number | null> = input<number | null>(null);
  public readonly animation: InputSignal<CountUpAnimation> = input<CountUpAnimation>('roll');
  public readonly scope: InputSignal<CountUpScope> = input<CountUpScope>('tail');

  protected readonly rollDigits: readonly string[] = COUNT_UP_ROLL_DIGITS;

  private readonly host: ElementRef<HTMLElement> = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef: DestroyRef = inject<DestroyRef>(DestroyRef);
  private readonly visibility: VisibilityObserverService =
    inject<VisibilityObserverService>(VisibilityObserverService);

  private readonly formatter: Signal<Intl.NumberFormat> = computed(
    (): Intl.NumberFormat =>
      new Intl.NumberFormat(COUNT_UP_LOCALE, {
        ...COUNT_UP_FORMAT_OPTIONS[this.format()],
        minimumFractionDigits: this.decimals(),
        maximumFractionDigits: this.decimals(),
      })
  );

  private readonly config: Signal<CountUpSpeedConfig> = computed(
    (): CountUpSpeedConfig => COUNT_UP_SPEEDS[this.speed()]
  );
  private readonly totalDuration: Signal<number> = computed(
    (): number => this.duration() ?? this.config().durationMs
  );

  protected readonly label: Signal<string> = computed((): string =>
    this.formatter().format(this.value())
  );
  protected readonly parts: WritableSignal<CountUpPart[] | null> = signal<CountUpPart[] | null>(
    null
  );

  private isAnimated: boolean = false;
  private isVisible: boolean = false;
  private displayed: number = 0;
  private frameId: number | null = null;
  private stopObserving: (() => void) | null = null;

  constructor() {
    effect((): void => {
      const target: number = this.value();
      untracked((): void => this._onValueChange(target));
    });

    afterNextRender((): void => {
      if (window.matchMedia(REDUCED_MOTION_QUERY).matches) return;

      this.isAnimated = true;
      this._onValueChange(this.value());
      this.stopObserving = this.visibility.observeOnce(this.host.nativeElement, (): void => {
        this.isVisible = true;
        this._animate(this.value());
      });
    });

    this.destroyRef.onDestroy((): void => {
      this._cancelFrame();
      this.stopObserving?.();
    });
  }

  private _onValueChange(to: number): void {
    if (!this.isAnimated || !Number.isFinite(to)) return;

    if (this.isVisible) {
      this._animate(to);
      return;
    }

    const from: number = this._startFrom(to);
    this.parts.set(this._frame(this._layout(from, to), from, to, 0));
  }

  private _animate(to: number): void {
    this._cancelFrame();
    const from: number = this._startFrom(to);

    if (from === to) {
      this.parts.set(null);
      return;
    }

    const layout: CountUpSlot[] = this._layout(from, to);
    const duration: number = this.totalDuration();
    const start: number = performance.now();

    const step = (now: number): void => {
      const elapsed: number = now - start;

      if (elapsed >= duration) {
        this.displayed = to;
        this.frameId = null;
        this.parts.set(null);
        return;
      }

      this.displayed = this._valueAt(from, to, elapsed / duration);
      this.parts.set(this._frame(layout, from, to, elapsed));
      this.frameId = requestAnimationFrame(step);
    };

    this.frameId = requestAnimationFrame(step);
  }

  private _layout(from: number, to: number): CountUpSlot[] {
    const template: number = Math.abs(to) >= Math.abs(from) ? to : from;
    const parts: Intl.NumberFormatPart[] = this.formatter().formatToParts(template);
    let position: number = parts
      .filter((part: Intl.NumberFormatPart): boolean => this._isDigitPart(part))
      .reduce((count: number, part: Intl.NumberFormatPart): number => count + part.value.length, 0);

    return parts.flatMap((part: Intl.NumberFormatPart): CountUpSlot[] => {
      if (!this._isDigitPart(part)) {
        return [
          { position: null, text: part.value, hideWith: part.type === 'group' ? position : null },
        ];
      }

      return [...part.value].map((): CountUpSlot => {
        position--;
        return { position, text: '', hideWith: null };
      });
    });
  }

  private _frame(layout: CountUpSlot[], from: number, to: number, elapsed: number): CountUpPart[] {
    if (this.animation() === 'count') return this._countFrame(layout, from, to, elapsed);

    return this.scope() === 'all'
      ? this._digitRollFrame(layout, from, to, elapsed)
      : this._rollFrame(layout, from, to, elapsed);
  }

  private _rollFrame(
    layout: CountUpSlot[],
    from: number,
    to: number,
    elapsed: number
  ): CountUpPart[] {
    const progress: number = Math.min(elapsed / this.totalDuration(), 1);
    const scaled: number =
      Math.abs(this._valueAt(from, to, progress)) * Math.pow(10, this.decimals());
    const offsets: Map<number, number> = new Map<number, number>();

    const shiftedAt = (position: number): number => Math.floor(scaled / Math.pow(10, position));

    const offsetAt = (position: number): number => {
      const cached: number | undefined = offsets.get(position);
      if (cached !== undefined) return cached;

      const result: number =
        position === 0
          ? scaled % 10
          : (shiftedAt(position) % 10) + Math.max(offsetAt(position - 1) - 9, 0);
      offsets.set(position, result);
      return result;
    };

    const isLeading = (position: number): boolean =>
      position > this.decimals() && shiftedAt(position) === 0;

    return this._rollParts(layout, offsetAt, isLeading);
  }

  private _digitRollFrame(
    layout: CountUpSlot[],
    from: number,
    to: number,
    elapsed: number
  ): CountUpPart[] {
    const highest: number = this._highestPosition(layout);
    const rising: boolean = Math.abs(to) >= Math.abs(from);

    const offsetAt = (position: number): number => {
      const start: number = this._shiftedValue(from, position) % 10;
      const end: number = this._shiftedValue(to, position) % 10;
      const distance: number = rising ? (end - start + 10) % 10 : -((start - end + 10) % 10);
      const progress: number = Math.min(elapsed / this._positionDuration(position, highest), 1);
      const offset: number = start + distance * this.config().easing(progress);
      return ((offset % 10) + 10) % 10;
    };

    const isLeading = (position: number): boolean =>
      position > this.decimals() &&
      (this._shiftedValue(from, position) === 0 || this._shiftedValue(to, position) === 0);

    return this._rollParts(layout, offsetAt, isLeading);
  }

  private _rollParts(
    layout: CountUpSlot[],
    offsetAt: (position: number) => number,
    isLeading: (position: number) => boolean
  ): CountUpPart[] {
    const isHidden = (position: number): boolean => isLeading(position) && offsetAt(position) === 0;

    return layout.map((slot: CountUpSlot): CountUpPart => {
      if (slot.position !== null) {
        return {
          text: '',
          hidden: isHidden(slot.position),
          roll: {
            translate: (-offsetAt(slot.position) * 100) / COUNT_UP_ROLL_DIGITS.length,
            blankZero: isLeading(slot.position),
          },
        };
      }
      return {
        text: slot.text,
        hidden: slot.hideWith !== null && isHidden(slot.hideWith),
        roll: null,
      };
    });
  }

  private _shiftedValue(value: number, position: number): number {
    const scaled: number = Math.round(Math.abs(value) * Math.pow(10, this.decimals()));
    return Math.floor(scaled / Math.pow(10, position));
  }

  private _countFrame(
    layout: CountUpSlot[],
    from: number,
    to: number,
    elapsed: number
  ): CountUpPart[] {
    const scale: number = Math.pow(10, this.decimals());
    const highest: number = this._highestPosition(layout);
    const shifted: Map<number, number> = new Map<number, number>();

    const shiftedAt = (position: number): number => {
      const cached: number | undefined = shifted.get(position);
      if (cached !== undefined) return cached;

      const progress: number = Math.min(elapsed / this._positionDuration(position, highest), 1);
      const current: number = this._valueAt(from, to, progress);
      const raw: number = Math.floor((Math.abs(current) * scale) / Math.pow(10, position));
      const lowerBound: number = position < highest ? shiftedAt(position + 1) * 10 : raw;
      const result: number = Math.min(Math.max(raw, lowerBound), lowerBound + 9);
      shifted.set(position, result);
      return result;
    };

    const isHidden = (position: number): boolean =>
      position > this.decimals() && shiftedAt(position) === 0;

    return layout.map((slot: CountUpSlot): CountUpPart => {
      if (slot.position !== null) {
        return {
          text: String(shiftedAt(slot.position) % 10),
          hidden: isHidden(slot.position),
          roll: null,
        };
      }
      return {
        text: slot.text,
        hidden: slot.hideWith !== null && isHidden(slot.hideWith),
        roll: null,
      };
    });
  }

  private _startFrom(to: number): number {
    if (this.scope() === 'all') return this.displayed;

    const maxDistance: number = COUNT_UP_MAX_STEPS / Math.pow(10, this.decimals());
    if (Math.abs(to - this.displayed) <= maxDistance) return this.displayed;

    return to - Math.sign(to - this.displayed) * maxDistance;
  }

  private _valueAt(from: number, to: number, progress: number): number {
    return from + (to - from) * this.config().easing(progress);
  }

  private _highestPosition(layout: CountUpSlot[]): number {
    return layout.reduce(
      (max: number, slot: CountUpSlot): number => Math.max(max, slot.position ?? 0),
      0
    );
  }

  private _positionDuration(position: number, highest: number): number {
    if (highest === 0) return this.totalDuration();

    return this.totalDuration() * (1 - (this.config().staggerRatio * position) / highest);
  }

  private _isDigitPart(part: Intl.NumberFormatPart): boolean {
    return part.type === 'integer' || part.type === 'fraction';
  }

  private _cancelFrame(): void {
    if (this.frameId === null) return;

    cancelAnimationFrame(this.frameId);
    this.frameId = null;
  }
}
