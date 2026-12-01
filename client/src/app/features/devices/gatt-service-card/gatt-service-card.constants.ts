import { CharacteristicProperty } from '@bluetooth-connect/shared';

export const CHARACTERISTIC_PROPERTY_LABELS: Record<CharacteristicProperty, string> = {
  broadcast: 'Diffusion',
  read: 'Lecture',
  'write-without-response': 'Écriture sans réponse',
  write: 'Écriture',
  notify: 'Notification',
  indicate: 'Indication',
  'authenticated-signed-writes': 'Écriture signée',
  'extended-properties': 'Propriétés étendues',
  'reliable-write': 'Écriture fiable',
  'writable-auxiliaries': 'Descripteurs modifiables',
};

export const PROPERTY_SEPARATOR = ', ';
export const NO_CHARACTERISTICS_MESSAGE = 'Aucune caractéristique exposée par ce service.';
