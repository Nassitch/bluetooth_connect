import { AIRPODS_FIXTURE } from '../../core/testing/bluetooth-service.mock';
import { BatteryFigureUtil } from './battery-figure.util';

describe('BatteryFigureUtil', () => {
  it('should describe each Apple pod with its in-ear and charging state', () => {
    const [left, right, airPodsCase] = BatteryFigureUtil.fromApple(AIRPODS_FIXTURE.apple!);
    expect(left).toEqual({ label: 'Gauche', value: '80 %', info: 'Dans l’oreille', charging: false, icon: null });
    expect(right).toEqual({ label: 'Droit', value: '90 %', info: 'En charge', charging: true, icon: 'flash-solid' });
    expect(airPodsCase).toEqual({ label: 'Boîtier', value: '—', info: null, charging: false, icon: null });
  });

  it('should describe a single battery level', () => {
    expect(BatteryFigureUtil.fromLevel(100)).toEqual({
      label: 'Batterie',
      value: '100 %',
      info: null,
      charging: false,
      icon: null,
    });
  });
});
