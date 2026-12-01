import { DeviceStatusStyle } from '../device-card/device-card.type';

export const AIRPODS_DEFAULT_TITLE = 'AirPods';
export const AIRPODS_LIVE_LABEL = 'En direct';
export const AIRPODS_WAITING_MESSAGE =
  'Ouvrez le boîtier de vos AirPods à proximité : leur batterie et leur port s’afficheront automatiquement.';

export const LID_STYLES: Record<'open' | 'closed', DeviceStatusStyle> = {
  open: { label: 'Boîtier ouvert', variant: 'primary' },
  closed: { label: 'Boîtier fermé', variant: 'secondary' },
};
