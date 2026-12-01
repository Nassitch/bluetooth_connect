import { Tab } from '@crepuscule/ui';

export const ROUTE_PATHS = {
  devices: 'devices',
  history: 'history',
  settings: 'settings',
} as const;

export const DEVICE_ADDRESS_PARAMETER = 'address';
export const ROOT_SEGMENT = '/';

export const NAVIGATION_TABS: Tab[] = [
  { id: ROUTE_PATHS.devices, label: 'Appareils', icon: 'bluetooth-solid' },
  { id: ROUTE_PATHS.history, label: 'Historique', icon: 'clock-solid' },
  { id: ROUTE_PATHS.settings, label: 'Réglages', icon: 'settings-solid' },
];

export const APPLICATION_TITLE = 'Bluetooth Connect';
export const URL_SEGMENT_PATTERN = /^\/([^/?#]*)/;
