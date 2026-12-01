import { PercentUtil } from './percent.util';

describe('PercentUtil', () => {
  it('should append the percent suffix', () => {
    expect(PercentUtil.format(80)).toBe('80 %');
  });

  it('should render a dash for unknown values', () => {
    expect(PercentUtil.format(null)).toBe('—');
  });
});
