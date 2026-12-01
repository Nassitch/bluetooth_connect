import { BadgeVariantType } from '@crepuscule/ui';

export type DeviceStatus = 'connected' | 'paired' | 'nearby';

export interface DeviceStatusStyle {
  label: string;
  variant: BadgeVariantType;
}

export interface DeviceFact {
  label: string;
  value: string;
}
