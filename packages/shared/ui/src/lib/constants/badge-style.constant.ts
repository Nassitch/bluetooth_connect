import { BadgeVariantType } from '../models/badge-variant.type';
import { SizeType } from '../models/size.type';

export const BADGE_COLOR_MAP: Map<BadgeVariantType, string> = new Map<BadgeVariantType, string>([
  ['primary', 'bg-(--primary) text-(--white)'],
  ['secondary', 'bg-(--primary-light) border-1 border-(--primary) text-(--primary)'],
  [
    'secondary-dark',
    'bg-(--gray-glace-light) border-1 border-(--glace-light) text-(--text-primary)',
  ],
  ['danger', 'bg-(--danger-light) border-(--danger) text-(--danger)'],
  ['success', 'bg-(--success-light) border-(--success) text-(--success)'],
  ['info', 'bg-(--info-light) border-(--info) text-(--info)'],
  ['warning', 'bg-(--warning-light) border-(--warning) text-(--warning)'],
  ['auto', 'text-(--black)'],
]);

export const BADGE_SIZE_MAP: Map<SizeType, string> = new Map<SizeType, string>([
  ['xxs', 'px-2.5 py-0.5 text-xs'],
  ['xs', 'px-2.5 py-0.5 text-xs'],
  ['s', 'px-2.5 py-0.5 text-xs'],
  ['m', 'px-3 py-0.5 text-sm'],
  ['l', 'px-5 py-0.75 text-base'],
  ['xl', 'px-4 py-1.5 text-base'],
  ['xxl', 'px-4 py-1.5 text-base'],
]);
