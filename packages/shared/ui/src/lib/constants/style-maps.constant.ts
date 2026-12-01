import { ColorType, SpinnerColorType } from '../models/color.type';
import { SizeType } from '../models/size.type';
import { ButtonSizeType } from '../models/button-size.type';
import { BarSurface } from '../models/bar-surface.type';

export const BAR_SURFACE_MAP: Map<BarSurface, string> = new Map<BarSurface, string>([
  ['primary-light', 'bar-frosted bar-frosted-primary-light'],
  ['background-light', 'bar-frosted'],
]);

export const BUTTON_COLOR_MAP: Map<ColorType, string> = new Map<ColorType, string>([
  ['primary', ' e-primary'],
  ['accent', ' e-accent'],
  ['secondary', ' e-secondary'],
  ['secondary-dark', ' e-secondary-dark'],
  ['danger', ' e-danger'],
  ['success', ' e-success'],
  ['info', ' e-info'],
  ['warning', ' e-warning'],
  ['yellow', ' e-yellow-300'],
  ['green', ' e-green-300'],
  ['red', ' e-red-300'],
]);

export const ICON_BUTTON_COLOR_MAP: Map<ColorType, string> = new Map<ColorType, string>([
  ['primary', 'var(--white)'],
  ['accent', 'var(--black)'],
  ['secondary', 'var(--primary)'],
  ['secondary-dark', 'var(--text-primary)'],
  ['danger', 'var(--danger)'],
  ['success', 'var(--success)'],
  ['info', 'var(--info)'],
  ['warning', 'var(--warning)'],
]);

export const SPINNER_COLOR_MAP: Map<SpinnerColorType, string> = new Map<SpinnerColorType, string>([
  ['primary', 'text-(--primary)'],
  ['secondary', 'text-(--white)'],
  ['success', 'text-(--success)'],
  ['info', 'text-(--info)'],
  ['warning', 'text-(--warning)'],
  ['danger', 'text-(--danger)'],
  ['inherit', 'text-current'],
]);

export const BUTTON_SIZE_MAP: Map<ButtonSizeType, string> = new Map<ButtonSizeType, string>([
  ['xxs', ' btn--xxs'],
  ['xs', ' btn--xs'],
  ['m', ' btn--m'],
  ['l', ' btn--l'],
  ['xl', ' btn--xl'],
  ['xxl', ' btn--xxl'],
  ['full', ' w-full'],
]);

export const ICON_SIZE_MAP: Map<SizeType, string> = new Map<SizeType, string>([
  ['xxs', 'size-3.5'],
  ['xs', 'size-4'],
  ['s', 'size-5'],
  ['m', 'size-6'],
  ['l', 'size-8'],
  ['xl', 'size-12'],
  ['xxl', 'size-16'],
]);

export const BUTTON_ICON_SIZE_MAP: Map<ButtonSizeType, SizeType> = new Map<
  ButtonSizeType,
  SizeType
>([
  ['xxs', 'xs'],
  ['xs', 'xs'],
  ['s', 's'],
  ['m', 's'],
  ['l', 's'],
  ['xl', 'm'],
  ['xxl', 'm'],
  ['full', 's'],
]);

export const SPINNER_SIZE_MAP: Map<SizeType, string> = new Map<SizeType, string>([
  ['xxs', 'h-2 w-2 '],
  ['xs', 'h-3 w-3 '],
  ['s', 'h-4 w-4 '],
  ['m', 'h-6 w-6 '],
  ['l', 'h-10 w-10 '],
  ['xl', 'h-12 w-12 '],
  ['xxl', 'h-16 w-16 '],
]);
