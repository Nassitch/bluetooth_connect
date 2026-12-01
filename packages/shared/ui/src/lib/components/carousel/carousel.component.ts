import {
  Component,
  computed,
  input,
  InputSignal,
  linkedSignal,
  signal,
  Signal,
  WritableSignal,
  inject,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonComponent } from '../button/button.component';
import { BadgeComponent } from '../badge/badge.component';
import { IconComponent } from '../icon/icon.component';
import { TimeComponent } from '../time/time.component';
import { CarouselSlide } from '../../models/carousel-slide.interface';
import { CarouselCardLayout } from '../../models/carousel-card-layout.interface';
import { CarouselStackLayer } from '../../models/carousel-stack-layer.interface';
import { CarouselOrientation } from '../../models/carousel-orientation.type';
import { CarouselOrientationStyle } from '../../models/carousel-orientation-style.interface';
import { CarouselDisplayMode } from '../../models/carousel-display-mode.type';
import { CarouselDisplayModeStyle } from '../../models/carousel-display-mode-style.interface';
import {
  CAROUSEL_AUTOPLAY_DELAY_MS,
  CAROUSEL_DISPLAY_MODE_STYLES,
  CAROUSEL_ORIENTATION_STYLES,
  CAROUSEL_SWIPE_THRESHOLD_PX,
} from '../../constants/carousel.constant';
import { UiLabels } from '../../config/ui-labels.interface';
import { UI_LABELS } from '../../config/ui-labels.token';

@Component({
  imports: [RouterLink, ButtonComponent, BadgeComponent, IconComponent, TimeComponent],
  selector: 'ui-carousel',
  styleUrl: './carousel.component.css',
  templateUrl: './carousel.component.html',
  host: {
    '(pointerenter)': 'hovered.set($event.pointerType === "mouse")',
    '(pointerleave)': 'hovered.set(false)',
    '(focusin)': 'onFocusIn($event)',
    '(focusout)': 'keyboardFocused.set(false)',
  },
})
export class CarouselComponent {
  protected readonly labels: UiLabels = inject<UiLabels>(UI_LABELS);

  public readonly slides: InputSignal<CarouselSlide[]> = input.required<CarouselSlide[]>();
  public readonly label: InputSignal<string> = input<string>(this.labels.carousel.label);
  public readonly autoplayDelay: InputSignal<number> = input<number>(CAROUSEL_AUTOPLAY_DELAY_MS);
  public readonly orientation: InputSignal<CarouselOrientation> =
    input<CarouselOrientation>('vertical');
  public readonly priority: InputSignal<boolean> = input<boolean>(false);
  public readonly displayMode: InputSignal<CarouselDisplayMode> =
    input<CarouselDisplayMode>('stack');
  public readonly showPlayPause: InputSignal<boolean> = input<boolean>(true);

  protected readonly orientationStyle: Signal<CarouselOrientationStyle> = computed(
    (): CarouselOrientationStyle => CAROUSEL_ORIENTATION_STYLES[this.orientation()]
  );

  protected readonly displayModeStyle: Signal<CarouselDisplayModeStyle> = computed(
    (): CarouselDisplayModeStyle => CAROUSEL_DISPLAY_MODE_STYLES[this.displayMode()]
  );

  protected readonly hovered: WritableSignal<boolean> = signal<boolean>(false);
  protected readonly keyboardFocused: WritableSignal<boolean> = signal<boolean>(false);
  protected readonly dragOffset: WritableSignal<number | null> = signal<number | null>(null);

  protected readonly stopped: WritableSignal<boolean> = signal<boolean>(false);

  protected readonly isRunning: Signal<boolean> = computed(
    (): boolean =>
      !this.stopped() && !this.hovered() && !this.keyboardFocused() && this.dragOffset() === null
  );

  protected readonly hasControls: Signal<boolean> = computed(
    (): boolean => this.slides().length > 1
  );

  protected readonly activeIndex: WritableSignal<number> = linkedSignal<CarouselSlide[], number>({
    source: this.slides,
    computation: (): number => 0,
  });

  protected readonly cardLayouts: Signal<CarouselCardLayout[]> = computed(
    (): CarouselCardLayout[] =>
      this.slides().map((_: CarouselSlide, index: number): CarouselCardLayout =>
        this.cardLayout(index - this.activeIndex())
      )
  );

  private swipeStartX: number = 0;

  protected goTo(index: number): void {
    const count: number = this.slides().length;
    this.activeIndex.set((index + count) % count);
  }

  protected goToPrevious(): void {
    this.goTo(this.activeIndex() - 1);
  }

  protected goToNext(): void {
    this.goTo(this.activeIndex() + 1);
  }

  protected dotLabel(slide: CarouselSlide, index: number): string {
    return slide.step
      ? this.labels.navigation.step(slide.step)
      : this.labels.carousel.slide(index + 1);
  }

  protected onFocusIn(event: FocusEvent): void {
    this.keyboardFocused.set(
      event.target instanceof Element && event.target.matches(':focus-visible')
    );
  }

  protected onSwipeStart(event: PointerEvent): void {
    if (event.pointerType === 'mouse' || !this.hasControls()) return;

    this.swipeStartX = event.clientX;
    this.dragOffset.set(0);
  }

  protected onSwipeMove(event: PointerEvent): void {
    if (this.dragOffset() === null) return;

    this.dragOffset.set(event.clientX - this.swipeStartX);
  }

  protected onSwipeEnd(): void {
    const offset: number | null = this.dragOffset();
    this.dragOffset.set(null);
    if (offset === null || Math.abs(offset) < CAROUSEL_SWIPE_THRESHOLD_PX) return;

    if (offset < 0) {
      this.goToNext();
    } else {
      this.goToPrevious();
    }
  }

  private cardLayout(offset: number): CarouselCardLayout {
    const { layers, dragsNeighbors }: CarouselDisplayModeStyle = this.displayModeStyle();
    const depth: number = Math.abs(offset);
    const lastDepth: number = layers.length - 1;
    const layer: CarouselStackLayer = layers[Math.min(depth, lastDepth)];
    const drag: number = offset === 0 || dragsNeighbors ? (this.dragOffset() ?? 0) : 0;

    return {
      active: offset === 0,
      visible: depth <= lastDepth,
      transform: `translateX(calc(${Math.sign(offset) * layer.shiftPercent}% + ${drag}px)) scale(${layer.scale})`,
      filter: `brightness(${layer.brightness})`,
      zIndex: this.slides().length - depth,
    };
  }
}
