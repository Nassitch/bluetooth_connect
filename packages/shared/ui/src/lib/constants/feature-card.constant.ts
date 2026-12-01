import { FeatureCardStyle } from '../models/feature-card-style.interface';
import { FeatureCardTone } from '../models/feature-card-tone.type';

export const FEATURE_CARD_TONES: ReadonlyArray<FeatureCardTone> = [
  'yellow',
  'purple',
  'green',
  'blue',
  'red',
];

export const FEATURE_CARD_STYLE_MAP: ReadonlyMap<FeatureCardTone, FeatureCardStyle> = new Map<
  FeatureCardTone,
  FeatureCardStyle
>([
  ['yellow', { surface: 'bg-(--yellow-650)/15', tint: 'text-(--yellow-650)' }],
  ['purple', { surface: 'bg-(--purple-650)/12', tint: 'text-(--purple-650)' }],
  ['green', { surface: 'bg-(--green-650)/12', tint: 'text-(--green-650)' }],
  ['blue', { surface: 'bg-(--blue-650)/12', tint: 'text-(--blue-650)' }],
  ['red', { surface: 'bg-(--red-650)/12', tint: 'text-(--red-650)' }],
]);

export function featureCardTone(index: number): FeatureCardTone {
  return FEATURE_CARD_TONES[index % FEATURE_CARD_TONES.length];
}
