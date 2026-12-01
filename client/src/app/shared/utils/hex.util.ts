import { HEX_PREFIX, HEX_RADIX, HEX_WORD_WIDTH } from './hex.constants';

export class HexUtil {
  public static format(value: number, width: number = HEX_WORD_WIDTH): string {
    return `${HEX_PREFIX}${value.toString(HEX_RADIX).toUpperCase().padStart(width, '0')}`;
  }
}
