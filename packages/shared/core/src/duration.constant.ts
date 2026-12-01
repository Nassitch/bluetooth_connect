import { DurationUnit, DurationUnitLabel } from './duration.type';

export const DURATION_UNIT_LABELS: Readonly<Record<DurationUnit, DurationUnitLabel>> = {
  day: {
    singular: 'jour',
    plural: 'jours',
    remainingSingular: 'restant',
    remainingPlural: 'restants',
  },
  hour: {
    singular: 'heure',
    plural: 'heures',
    remainingSingular: 'restante',
    remainingPlural: 'restantes',
  },
  minute: {
    singular: 'minute',
    plural: 'minutes',
    remainingSingular: 'restante',
    remainingPlural: 'restantes',
  },
};

export const DURATION_OVERDUE_PREFIX: string = 'En retard de';
