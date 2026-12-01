import { SettingKey } from '@bluetooth-connect/shared';

export type SettingKind = 'number' | 'boolean';

export type SettingSection = 'scan' | 'history' | 'inspection';

export interface SettingBounds {
  minimum: number;
  maximum: number;
}

export interface SettingDescriptor {
  label: string;
  description: string;
  kind: SettingKind;
  section: SettingSection;
  bounds: SettingBounds | null;
}

export interface SettingView extends SettingDescriptor {
  key: SettingKey;
  labelId: string;
  numericValue: number;
  enabled: boolean;
}

export interface SettingGroup {
  section: SettingSection;
  title: string;
  views: SettingView[];
}
