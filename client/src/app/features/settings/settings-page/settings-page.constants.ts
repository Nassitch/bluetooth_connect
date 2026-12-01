import { SettingKey } from '@bluetooth-connect/shared';

import { SettingDescriptor, SettingSection } from './settings-page.type';

export const SETTING_DESCRIPTORS: Record<SettingKey, SettingDescriptor> = {
  'scan.duration': {
    label: 'Durée du scan (secondes)',
    description: 'Durée pendant laquelle les annonces Bluetooth sont écoutées.',
    kind: 'number',
    section: 'scan',
    bounds: { minimum: 1, maximum: 60 },
  },
  'scan.include_nearby': {
    label: 'Appareils à proximité',
    description: 'Afficher aussi les appareils non appairés détectés autour de vous.',
    kind: 'boolean',
    section: 'scan',
    bounds: null,
  },
  'scan.minimum_rssi': {
    label: 'Signal minimal (dBm)',
    description: 'Les appareils à proximité dont le signal est plus faible sont ignorés.',
    kind: 'number',
    section: 'scan',
    bounds: { minimum: -127, maximum: 0 },
  },
  'history.retention_days': {
    label: 'Conservation des relevés (jours)',
    description: 'Les relevés plus anciens sont supprimés à chaque scan. 0 conserve tout.',
    kind: 'number',
    section: 'history',
    bounds: { minimum: 0, maximum: 3650 },
  },
  'inspection.read_values': {
    label: 'Lire les valeurs GATT',
    description: 'Lire chaque caractéristique lisible pendant l’inspection (plus lent, plus complet).',
    kind: 'boolean',
    section: 'inspection',
    bounds: null,
  },
};

export const SETTING_SECTION_TITLES: Record<SettingSection, string> = {
  scan: 'Scan Bluetooth',
  history: 'Historique',
  inspection: 'Inspection des appareils',
};

export const SETTING_SECTIONS: SettingSection[] = ['scan', 'history', 'inspection'];
export const BOOLEAN_TRUE = 'true';
export const SETTING_LABEL_ID_PREFIX = 'setting-label-';
export const SETTING_SAVED_MESSAGE = 'Réglage enregistré.';
