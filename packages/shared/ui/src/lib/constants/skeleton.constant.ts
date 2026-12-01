import { SkeletonVariant } from '../models/skeleton-variant.type';

export const SKELETON_BORDER_RADIUS: Readonly<Record<Exclude<SkeletonVariant, 'button'>, string>> = {
  text: 'var(--round-xs)',
  circle: '50%',
  rectangle: 'var(--round-s)',
};

export const SKELETON_AUTO_SIZED_VARIANT_BY_TAG: Readonly<Record<string, SkeletonVariant>> = {
  'UI-BUTTON': 'button',
  'UI-INPUT': 'rectangle',
  'UI-SELECT': 'rectangle',
  'UI-TEXT-AREA': 'rectangle',
  'UI-CHECK-BOX': 'rectangle',
  'UI-RADIO': 'circle',
};

export const SKELETON_CONTROL_SELECTOR: string = 'input, textarea, select, button';
export const SKELETON_LABEL_SELECTOR: string = 'label';
export const SKELETON_BACKGROUND: string = 'var(--glace-light)';
