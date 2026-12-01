export type CountUpFormat = 'number' | 'currency' | 'percent';

export type CountUpSpeed = 'fast' | 'slow';

export type CountUpAnimation = 'roll' | 'count';

export type CountUpScope = 'tail' | 'all';

export interface CountUpSpeedConfig {
  durationMs: number;
  staggerRatio: number;
  easing: (progress: number) => number;
}

export interface CountUpSlot {
  position: number | null;
  text: string;
  hideWith: number | null;
}

export interface CountUpRoll {
  translate: number;
  blankZero: boolean;
}

export interface CountUpPart {
  text: string;
  hidden: boolean;
  roll: CountUpRoll | null;
}
