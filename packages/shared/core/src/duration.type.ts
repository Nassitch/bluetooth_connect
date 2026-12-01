export type DurationUnit = 'day' | 'hour' | 'minute';

export interface DurationParts {
  value: number;
  unit: DurationUnit;
}

export interface DurationUnitLabel {
  singular: string;
  plural: string;
  remainingSingular: string;
  remainingPlural: string;
}
