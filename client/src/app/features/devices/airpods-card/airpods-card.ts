import { Component, DestroyRef, Signal, WritableSignal, computed, inject, signal } from '@angular/core';
import { AirPodsStatus } from '@bluetooth-connect/shared';
import { BadgeComponent, BentoCardComponent, KeyFigureComponent } from '@crepuscule/ui';
import { UnlistenFn } from '@tauri-apps/api/event';

import { BluetoothService } from '../../../core/bluetooth/bluetooth.service';
import { BatteryFigure } from '../../../shared/utils/battery-figure.type';
import { BatteryFigureUtil } from '../../../shared/utils/battery-figure.util';
import { DeviceStatusStyle } from '../device-card/device-card.type';
import {
  AIRPODS_DEFAULT_TITLE,
  AIRPODS_LIVE_LABEL,
  AIRPODS_WAITING_MESSAGE,
  LID_STYLES,
} from './airpods-card.constants';

@Component({
  selector: 'bc-airpods-card',
  imports: [BadgeComponent, BentoCardComponent, KeyFigureComponent],
  templateUrl: './airpods-card.html',
  styleUrl: './airpods-card.css',
  host: { class: 'block' },
})
export class AirPodsCard {
  private readonly bluetooth: BluetoothService = inject<BluetoothService>(BluetoothService);
  private readonly destroyRef: DestroyRef = inject<DestroyRef>(DestroyRef);

  protected readonly liveLabel: string = AIRPODS_LIVE_LABEL;
  protected readonly waitingMessage: string = AIRPODS_WAITING_MESSAGE;

  protected readonly status: WritableSignal<AirPodsStatus> = signal<AirPodsStatus>(null);

  protected readonly title: Signal<string> = computed(
    (): string => this.status()?.modelName ?? AIRPODS_DEFAULT_TITLE,
  );

  protected readonly batteries: Signal<BatteryFigure[]> = computed((): BatteryFigure[] => {
    const status: AirPodsStatus = this.status();
    return status ? BatteryFigureUtil.fromApple(status) : [];
  });

  protected readonly lid: Signal<DeviceStatusStyle | null> = computed((): DeviceStatusStyle | null => {
    const lidOpen: boolean | null = this.status()?.lidOpen ?? null;
    if (lidOpen === null) {
      return null;
    }
    return lidOpen ? LID_STYLES.open : LID_STYLES.closed;
  });

  constructor() {
    void this.connect();
  }

  private async connect(): Promise<void> {
    try {
      const unlisten: UnlistenFn = await this.bluetooth.onAirPodsChange((status: AirPodsStatus): void =>
        this.status.set(status),
      );
      this.destroyRef.onDestroy(unlisten);
      this.status.set(await this.bluetooth.airPods());
    } catch {
      this.status.set(null);
    }
  }
}
