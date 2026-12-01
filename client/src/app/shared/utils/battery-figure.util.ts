import { AppleProximity, PodStatus } from '@bluetooth-connect/shared';

import {
  BATTERY_LABEL,
  CHARGING_ICON,
  CHARGING_INFO,
  IN_EAR_INFO,
  INFO_SEPARATOR,
  POD_LABELS,
} from './battery-figure.constants';
import { BatteryFigure } from './battery-figure.type';
import { PercentUtil } from './percent.util';

export class BatteryFigureUtil {
  public static fromApple(apple: AppleProximity): BatteryFigure[] {
    return [
      BatteryFigureUtil.create(POD_LABELS.left, apple.left, apple.leftInEar),
      BatteryFigureUtil.create(POD_LABELS.right, apple.right, apple.rightInEar),
      BatteryFigureUtil.create(POD_LABELS.case, apple.case, false),
    ];
  }

  public static fromLevel(batteryPercent: number): BatteryFigure {
    return BatteryFigureUtil.create(BATTERY_LABEL, { batteryPercent, charging: false }, false);
  }

  private static create(label: string, status: PodStatus, inEar: boolean): BatteryFigure {
    const notes: string[] = [inEar ? IN_EAR_INFO : null, status.charging ? CHARGING_INFO : null].filter(
      (note: string | null): note is string => note !== null,
    );
    return {
      label,
      value: PercentUtil.format(status.batteryPercent),
      info: notes.length ? notes.join(INFO_SEPARATOR) : null,
      charging: status.charging,
      icon: status.charging ? CHARGING_ICON : null,
    };
  }
}
