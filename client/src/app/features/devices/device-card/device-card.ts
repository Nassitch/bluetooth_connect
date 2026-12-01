import { Component, InputSignal, Signal, computed, input } from '@angular/core';
import { Device, PodStatus } from '@bluetooth-connect/shared';
import {
  AccordionComponent,
  AccordionItem,
  BadgeComponent,
  BentoCardComponent,
  ButtonComponent,
  ButtonLink,
  InfoFieldComponent,
  KeyFigureComponent,
} from '@crepuscule/ui';

import { ROOT_SEGMENT, ROUTE_PATHS } from '../../../app.constants';
import { HEX_CLASS_WIDTH } from '../../../shared/utils/hex.constants';
import { HexUtil } from '../../../shared/utils/hex.util';
import { PercentUtil } from '../../../shared/utils/percent.util';
import {
  BATTERY_LABEL,
  CHARGING_INFO,
  CLASS_SEPARATOR,
  DEVICE_STATUS_STYLES,
  FAVORITE_LABEL,
  INSPECT_LABEL,
  LIST_SEPARATOR,
  POD_LABELS,
  SERVICES_ACCORDION_ID,
  SERVICES_SEPARATOR,
  SIGNAL_SUFFIX,
  TRANSPORT_LABELS,
  UNKNOWN_SERVICE_LABEL,
} from './device-card.constants';
import { BatteryFigure, DeviceFact, DeviceStatusStyle } from './device-card.type';

@Component({
  selector: 'bc-device-card',
  imports: [
    AccordionComponent,
    BadgeComponent,
    BentoCardComponent,
    ButtonComponent,
    InfoFieldComponent,
    KeyFigureComponent,
  ],
  templateUrl: './device-card.html',
  styleUrl: './device-card.css',
  host: { class: 'block' },
})
export class DeviceCard {
  public readonly device: InputSignal<Device> = input.required<Device>();

  protected readonly favoriteLabel: string = FAVORITE_LABEL;
  protected readonly inspectLabel: string = INSPECT_LABEL;

  protected readonly title: Signal<string> = computed(
    (): string => this.device().alias ?? this.device().name,
  );

  protected readonly inspectLink: Signal<ButtonLink> = computed((): ButtonLink => [
    ROOT_SEGMENT,
    ROUTE_PATHS.devices,
    this.device().address,
  ]);

  protected readonly status: Signal<DeviceStatusStyle> = computed((): DeviceStatusStyle => {
    const device: Device = this.device();
    if (device.connected) {
      return DEVICE_STATUS_STYLES.connected;
    }
    return device.paired ? DEVICE_STATUS_STYLES.paired : DEVICE_STATUS_STYLES.nearby;
  });

  protected readonly transport: Signal<string> = computed(
    (): string => TRANSPORT_LABELS[this.device().transport],
  );

  protected readonly batteries: Signal<BatteryFigure[]> = computed((): BatteryFigure[] => {
    const device: Device = this.device();
    if (device.apple) {
      return [
        this.figure(POD_LABELS.left, device.apple.left),
        this.figure(POD_LABELS.right, device.apple.right),
        this.figure(POD_LABELS.case, device.apple.case),
      ];
    }
    return device.batteryPercent === null
      ? []
      : [this.figure(BATTERY_LABEL, { batteryPercent: device.batteryPercent, charging: false })];
  });

  protected readonly facts: Signal<DeviceFact[]> = computed((): DeviceFact[] => {
    const device: Device = this.device();
    const deviceClass = device.deviceClass;
    const identity = device.identity;
    const candidates: [string, string | null][] = [
      ['Adresse', device.address],
      ['Nom système', device.alias ? device.name : null],
      ['Modèle', device.apple?.modelName ?? identity?.productName ?? null],
      [
        'Classe',
        deviceClass
          ? [deviceClass.major, deviceClass.minor].filter(Boolean).join(CLASS_SEPARATOR) +
            ` (${HexUtil.format(deviceClass.raw, HEX_CLASS_WIDTH)})`
          : null,
      ],
      ['Rôles', deviceClass?.capabilities.length ? deviceClass.capabilities.join(LIST_SEPARATOR) : null],
      ['Fabricant', identity ? (identity.vendorName ?? HexUtil.format(identity.vendorId)) : null],
      ['Identifiant produit', identity ? HexUtil.format(identity.productId) : null],
      ['Signal', device.rssi === null ? null : `${device.rssi}${SIGNAL_SUFFIX}`],
    ];
    return candidates
      .filter((candidate): candidate is [string, string] => candidate[1] !== null)
      .map(([label, value]: [string, string]): DeviceFact => ({ label, value }));
  });

  protected readonly services: Signal<AccordionItem[]> = computed((): AccordionItem[] => {
    const services = this.device().services;
    if (!services.length) {
      return [];
    }
    return [
      {
        id: SERVICES_ACCORDION_ID,
        title: `Services (${services.length})`,
        content: services.map((service) => service.name ?? UNKNOWN_SERVICE_LABEL).join(SERVICES_SEPARATOR),
      },
    ];
  });

  private figure(label: string, status: PodStatus): BatteryFigure {
    return {
      label,
      value: PercentUtil.format(status.batteryPercent),
      info: status.charging ? CHARGING_INFO : null,
      charging: status.charging,
    };
  }
}
