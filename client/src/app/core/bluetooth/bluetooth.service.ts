import { Injectable } from '@angular/core';
import { InvokeArgs, invoke, isTauri } from '@tauri-apps/api/core';
import { Event, UnlistenFn, listen } from '@tauri-apps/api/event';
import {
  AirPodsStatus,
  Device,
  DeviceDetails,
  DevicePreference,
  HistoryRequest,
  InspectRequest,
  KnownDevice,
  Observation,
  PreferenceUpdate,
  ScanRequest,
  Setting,
  SettingUpdate,
  airPodsStatusSchema,
  deviceDetailsSchema,
  deviceListSchema,
  devicePreferenceSchema,
  knownDeviceListSchema,
  observationListSchema,
  settingListSchema,
} from '@bluetooth-connect/shared';
import { ZodType } from 'zod';

import {
  BLUETOOTH_COMMANDS,
  BLUETOOTH_EVENTS,
  TAURI_UNAVAILABLE_MESSAGE,
  UNKNOWN_ERROR_MESSAGE,
} from './bluetooth.constants';
import { AirPodsListener, BluetoothCommand } from './bluetooth.type';

@Injectable({ providedIn: 'root' })
export class BluetoothService {
  scan(request: ScanRequest): Promise<Device[]> {
    return this.call(BLUETOOTH_COMMANDS.scanDevices, deviceListSchema, { request });
  }

  inspect(request: InspectRequest): Promise<DeviceDetails> {
    return this.call(BLUETOOTH_COMMANDS.inspectDevice, deviceDetailsSchema, { request });
  }

  updatePreference(update: PreferenceUpdate): Promise<DevicePreference> {
    return this.call(BLUETOOTH_COMMANDS.updateDevicePreference, devicePreferenceSchema, { update });
  }

  knownDevices(): Promise<KnownDevice[]> {
    return this.call(BLUETOOTH_COMMANDS.knownDevices, knownDeviceListSchema);
  }

  history(request: HistoryRequest): Promise<Observation[]> {
    return this.call(BLUETOOTH_COMMANDS.deviceHistory, observationListSchema, { request });
  }

  settings(): Promise<Setting[]> {
    return this.call(BLUETOOTH_COMMANDS.listSettings, settingListSchema);
  }

  updateSetting(update: SettingUpdate): Promise<Setting[]> {
    return this.call(BLUETOOTH_COMMANDS.updateSetting, settingListSchema, { update });
  }

  airPods(): Promise<AirPodsStatus> {
    return this.call(BLUETOOTH_COMMANDS.airPodsStatus, airPodsStatusSchema);
  }

  async onAirPodsChange(listener: AirPodsListener): Promise<UnlistenFn> {
    if (!isTauri()) {
      throw new Error(TAURI_UNAVAILABLE_MESSAGE);
    }
    return listen<unknown>(BLUETOOTH_EVENTS.airPodsChanged, (event: Event<unknown>): void => {
      const status = airPodsStatusSchema.safeParse(event.payload);
      if (status.success) {
        listener(status.data);
      }
    });
  }

  private async call<T>(
    command: BluetoothCommand,
    schema: ZodType<T>,
    args?: InvokeArgs,
  ): Promise<T> {
    if (!isTauri()) {
      throw new Error(TAURI_UNAVAILABLE_MESSAGE);
    }
    try {
      return schema.parse(await invoke<unknown>(command, args));
    } catch (error: unknown) {
      throw new Error(this.describe(error));
    }
  }

  private describe(error: unknown): string {
    if (typeof error === 'string') {
      return error;
    }
    return error instanceof Error ? error.message : UNKNOWN_ERROR_MESSAGE;
  }
}
