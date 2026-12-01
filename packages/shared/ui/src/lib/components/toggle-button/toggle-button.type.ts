export type ToggleButtonVariant = 'pill' | 'segmented';

export type ToggleButtonTone = 'primary' | 'neutral';

export interface ToggleButtonStyle {
  wrapper: string;
  list: string;
  indicator: string;
  horizontalPadding: string;
  button: string;
  count: string;
  defaultTone: ToggleButtonTone;
}

export interface ToggleButtonPalette {
  list: string;
  selected: string;
  idle: string;
}
