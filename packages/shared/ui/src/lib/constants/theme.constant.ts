import { ThemeType } from '../enums/theme.enum';
import { Theme } from '../models/theme.type';

export const THEME_ATTRIBUTE: string = 'data-theme';

export const DARK_MODE_START_HOUR: number = 20;
export const DARK_MODE_END_HOUR: number = 6;

export const THEME_TOGGLE_TARGET: Readonly<Record<Theme, Theme>> = {
  [ThemeType.LIGHT]: ThemeType.DARK,
  [ThemeType.DARK]: ThemeType.LIGHT,
};

export const THEME_TOGGLE_ICON: Readonly<Record<Theme, string>> = {
  [ThemeType.LIGHT]: 'moon-solid',
  [ThemeType.DARK]: 'sun-solid',
};
