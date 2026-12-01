import { PERCENT_SUFFIX, UNKNOWN_VALUE } from '../constants/display.constants';

export class PercentUtil {
  public static format(value: number | null): string {
    return value === null ? UNKNOWN_VALUE : `${value}${PERCENT_SUFFIX}`;
  }
}
