import { DateUtil } from '@crepuscule/core';
import { CarouselStackLayer } from '../models/carousel-stack-layer.interface';
import { CarouselOrientation } from '../models/carousel-orientation.type';
import { CarouselOrientationStyle } from '../models/carousel-orientation-style.interface';
import { CarouselDisplayMode } from '../models/carousel-display-mode.type';
import { CarouselDisplayModeStyle } from '../models/carousel-display-mode-style.interface';

export const CAROUSEL_AUTOPLAY_DELAY_MS: number = DateUtil.getExpirationDurationInSecondsMs(5);

export const CAROUSEL_SWIPE_THRESHOLD_PX: number = 50;

export const CAROUSEL_STACK_LAYERS: readonly CarouselStackLayer[] = [
  { shiftPercent: 0, scale: 1, brightness: 1 },
  { shiftPercent: 14, scale: 0.84, brightness: 0.8 },
  { shiftPercent: 24, scale: 0.76, brightness: 0.65 },
];

export const CAROUSEL_PEEK_LAYERS: readonly CarouselStackLayer[] = [
  { shiftPercent: 0, scale: 1, brightness: 1 },
  { shiftPercent: 97, scale: 0.85, brightness: 0.85 },
];

export const CAROUSEL_DISPLAY_MODE_STYLES: Readonly<
  Record<CarouselDisplayMode, CarouselDisplayModeStyle>
> = {
  stack: { layers: CAROUSEL_STACK_LAYERS, viewport: '', dragsNeighbors: false },
  peek: { layers: CAROUSEL_PEEK_LAYERS, viewport: 'w-full overflow-x-clip', dragsNeighbors: true },
};

export const CAROUSEL_ORIENTATION_STYLES: Readonly<
  Record<CarouselOrientation, CarouselOrientationStyle>
> = {
  vertical: {
    frame: 'w-[72%] max-w-xs sm:max-w-sm aspect-7/10',
    overlay:
      'bg-linear-5 from-black/90 via-black/70 via-25% sm:via-15% to-transparent to-55% sm:to-transparent to-30%',
    caption: 'gap-2 p-5 sm:p-6 text-(--white)',
    title: 'text-base sm:text-2xl',
    description: 'text-sm sm:text-base line-clamp-3',
  },
  horizontal: {
    frame: 'w-[82%] aspect-4/5 sm:aspect-video',
    overlay: '',
    caption:
      'gap-2 px-4 py-4 sm:px-6 sm:py-5 md:px-8 md:py-6 rounded-b-(--round-s) bg-(--text-inverse)/47 backdrop-blur-xs text-(--text-primary)',
    title: 'max-w-2xl text-base sm:text-xl md:text-3xl',
    description: 'hidden sm:line-clamp-2 max-w-2xl text-sm md:text-base text-(--text-secondary)',
  },
};
