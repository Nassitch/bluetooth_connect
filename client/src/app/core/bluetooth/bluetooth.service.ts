import { Injectable } from '@angular/core';
import { InvokeArgs, invoke, isTauri } from '@tauri-apps/api/core';
import {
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
  TAURI_UNAVAILABLE_MESSAGE,
  UNKNOWN_ERROR_MESSAGE,
} from './bluetooth.constants';
import { BluetoothCommand } from './bluetooth.type';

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
