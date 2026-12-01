import { AnimationUtil } from '../animations/animation.util';
import { CountUpFormat, CountUpSpeed, CountUpSpeedConfig } from '../models/count-up.type';

export const COUNT_UP_LOCALE: string = 'fr-FR';

export const COUNT_UP_SPEEDS: Record<CountUpSpeed, CountUpSpeedConfig> = {
  fast: { durationMs: 1400, staggerRatio: 0.4, easing: AnimationUtil.easeOutQuad },
  slow: { durationMs: 2600, staggerRatio: 0, easing: AnimationUtil.easeOutQuad },
};

export const COUNT_UP_MAX_STEPS: number = 5;

export const COUNT_UP_ROLL_DIGITS: readonly string[] = [
  '0',
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '0',
];

export const COUNT_UP_FORMAT_OPTIONS: Record<CountUpFormat, Intl.NumberFormatOptions> = {
  number: {},
  currency: { style: 'currency', currency: 'EUR' },
  percent: { style: 'unit', unit: 'percent' },
};

export const COUNT_UP_CURRENCY_DECIMALS: number = 2;
