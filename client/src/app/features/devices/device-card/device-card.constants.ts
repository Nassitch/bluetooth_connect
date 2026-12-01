import { Transport } from '@bluetooth-connect/shared';

import { DeviceStatus, DeviceStatusStyle } from './device-card.type';

export const DEVICE_STATUS_STYLES: Record<DeviceStatus, DeviceStatusStyle> = {
  connected: { label: 'Connecté', variant: 'success' },
  paired: { label: 'Appairé', variant: 'primary' },
  nearby: { label: 'À proximité', variant: 'secondary' },
};

export const TRANSPORT_LABELS: Record<Transport, string> = {
  classic: 'Bluetooth classique',
  le: 'Bluetooth Low Energy',
};

export const POD_LABELS = {
  left: 'Gauche',
  right: 'Droit',
  case: 'Boîtier',
} as const;

export const BATTERY_LABEL = 'Batterie';
export const CHARGING_INFO = 'En charge';
export const SIGNAL_SUFFIX = ' dBm';
export const CLASS_SEPARATOR = ' › ';
export const LIST_SEPARATOR = ', ';
export const SERVICES_SEPARATOR = ' · ';
export const SERVICES_ACCORDION_ID = 'services';
export const UNKNOWN_SERVICE_LABEL = 'Service inconnu';
export const FAVORITE_LABEL = 'Favori';
export const INSPECT_LABEL = 'Inspecter';
