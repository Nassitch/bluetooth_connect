import {
  Device,
  DeviceDetails,
  DevicePreference,
  KnownDevice,
  Observation,
  Setting,
} from '@bluetooth-connect/shared';
import { vi } from 'vitest';

import { BluetoothService } from '../bluetooth/bluetooth.service';

export const DEVICE_FIXTURE: Device = {
  address: '00:11:22:33:44:55',
  name: 'BeatsPill+',
  transport: 'classic',
  paired: true,
  connected: true,
  rssi: null,
  batteryPercent: 100,
  deviceClass: {
    raw: 0x2c0414,
    major: 'Audio/Vidéo',
    minor: 'Haut-parleur',
    capabilities: ['Rendu', 'Capture', 'Audio'],
  },
  identity: {
    source: 2,
    vendorId: 0x290b,
    productId: 0x2600,
    vendorName: null,
    productName: null,
  },
  services: [{ uuid: '0000110b-0000-1000-8000-00805f9b34fb', name: 'Récepteur audio (A2DP)' }],
  apple: null,
  alias: null,
  favorite: false,
};

export const AIRPODS_FIXTURE: Device = {
  ...DEVICE_FIXTURE,
  address: '00:11:22:33:44:66',
  name: 'AirPods',
  connected: false,
  batteryPercent: null,
  apple: {
    modelId: 0x200f,
    modelName: 'AirPods (2e génération)',
    left: { batteryPercent: 80, charging: false },
    right: { batteryPercent: 90, charging: true },
    case: { batteryPercent: null, charging: false },
    leftInEar: true,
    rightInEar: false,
    lidOpen: true,
    rssi: -52,
  },
};

export const KNOWN_DEVICE_FIXTURE: KnownDevice = {
  address: DEVICE_FIXTURE.address,
  name: DEVICE_FIXTURE.name,
  firstSeen: '2026-12-01T10:00:00Z',
  lastSeen: '2026-12-01T11:00:00Z',
  lastBattery: 100,
  observationCount: 3,
};

export const OBSERVATION_FIXTURE: Observation = {
  seenAt: '2026-12-01T11:00:00Z',
  connected: true,
  rssi: -50,
  battery: 100,
  batteryLeft: null,
  batteryRight: null,
  batteryCase: null,
};

export const SETTINGS_FIXTURE: Setting[] = [
  { key: 'scan.duration', value: '8', defaultValue: '8' },
  { key: 'scan.include_nearby', value: 'false', defaultValue: 'false' },
  { key: 'scan.minimum_rssi', value: '-100', defaultValue: '-100' },
  { key: 'history.retention_days', value: '90', defaultValue: '90' },
  { key: 'inspection.read_values', value: 'true', defaultValue: 'true' },
];

export const DETAILS_FIXTURE: DeviceDetails = {
  address: DEVICE_FIXTURE.address,
  name: DEVICE_FIXTURE.name,
  identity: DEVICE_FIXTURE.identity,
  productVersion: '1.2.0',
  properties: [
    {
      source: 'Windows · Bluetooth classique',
      key: 'System.Devices.Aep.IsConnected',
      label: 'Connecté',
      value: 'true',
    },
  ],
  sdpRecords: [
    {
      uuid: '00000000-deca-fade-deca-deafdecacaff',
      name: 'Protocole accessoire Apple (iAP2)',
      serviceName: 'iAP2',
      rfcommChannel: 2,
      profiles: [{ uuid: '00001101-0000-1000-8000-00805f9b34fb', name: 'Port série (SPP)', version: '1.2' }],
      attributes: [{ id: 0x0100, name: 'Nom du service', raw: '25 04 69 41 50 32', decoded: '"iAP2"' }],
    },
    {
      uuid: '9f7e1c2a-0000-4000-8000-000000000001',
      name: null,
      serviceName: null,
      rfcommChannel: 5,
      profiles: [],
      attributes: [],
    },
  ],
  gattServices: [
    {
      uuid: '0000180a-0000-1000-8000-00805f9b34fb',
      name: "Informations de l'appareil",
      characteristics: [
        {
          uuid: '00002a26-0000-1000-8000-00805f9b34fb',
          name: 'Révision du firmware',
          properties: ['read'],
          raw: '31 2E 32',
          decoded: '1.2',
        },
      ],
    },
  ],
  warnings: ['Bluetooth Low Energy indisponible : élément introuvable'],
  alias: null,
  favorite: false,
};

export const PREFERENCE_FIXTURE: DevicePreference = {
  address: DEVICE_FIXTURE.address,
  alias: 'Enceinte salon',
  favorite: true,
};

export function createBluetoothServiceMock() {
  return {
    scan: vi.fn<BluetoothService['scan']>().mockResolvedValue([DEVICE_FIXTURE]),
    inspect: vi.fn<BluetoothService['inspect']>().mockResolvedValue(DETAILS_FIXTURE),
    updatePreference: vi
      .fn<BluetoothService['updatePreference']>()
      .mockResolvedValue(PREFERENCE_FIXTURE),
    knownDevices: vi
      .fn<BluetoothService['knownDevices']>()
      .mockResolvedValue([KNOWN_DEVICE_FIXTURE]),
    history: vi.fn<BluetoothService['history']>().mockResolvedValue([OBSERVATION_FIXTURE]),
    settings: vi.fn<BluetoothService['settings']>().mockResolvedValue(SETTINGS_FIXTURE),
    updateSetting: vi
      .fn<BluetoothService['updateSetting']>()
      .mockResolvedValue(SETTINGS_FIXTURE),
    airPods: vi.fn<BluetoothService['airPods']>().mockResolvedValue(AIRPODS_FIXTURE.apple),
    onAirPodsChange: vi
      .fn<BluetoothService['onAirPodsChange']>()
      .mockResolvedValue((): void => undefined),
  };
}
