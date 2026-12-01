import { HexUtil } from './hex.util';

describe('HexUtil', () => {
  it('should format a 16-bit value', () => {
    expect(HexUtil.format(0x4c)).toBe('0x004C');
  });

  it('should honour a custom width', () => {
    expect(HexUtil.format(0x2c0414, 6)).toBe('0x2C0414');
  });
});
