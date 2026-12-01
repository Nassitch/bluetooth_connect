import { ThemeType } from '../enums/theme.enum';
import { Theme } from '../models/theme.type';
import { DARK_MODE_END_HOUR, DARK_MODE_START_HOUR } from '../constants/theme.constant';

export function resolveScheduledTheme(date: Date): Theme {
  const hour: number = date.getHours();

  return hour >= DARK_MODE_START_HOUR || hour < DARK_MODE_END_HOUR
    ? ThemeType.DARK
    : ThemeType.LIGHT;
}

export function millisecondsUntilNextSwitch(date: Date): number {
  const hour: number = date.getHours();
  const nextSwitch: Date = new Date(date);

  nextSwitch.setMinutes(0, 0, 0);

  if (hour < DARK_MODE_END_HOUR) {
    nextSwitch.setHours(DARK_MODE_END_HOUR);
  } else if (hour < DARK_MODE_START_HOUR) {
    nextSwitch.setHours(DARK_MODE_START_HOUR);
  } else {
    nextSwitch.setDate(nextSwitch.getDate() + 1);
    nextSwitch.setHours(DARK_MODE_END_HOUR);
  }

  return nextSwitch.getTime() - date.getTime();
}
