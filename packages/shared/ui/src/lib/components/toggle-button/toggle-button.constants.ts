import {
  ToggleButtonPalette,
  ToggleButtonStyle,
  ToggleButtonTone,
  ToggleButtonVariant,
} from './toggle-button.type';

export const TOGGLE_BUTTON_STYLES: Record<ToggleButtonVariant, ToggleButtonStyle> = {
  pill: {
    wrapper: 'flex justify-center',
    list: 'relative grid grid-flow-col auto-cols-fr rounded-(--round-s) p-1',
    indicator: 'top-1 bottom-1 left-1 rounded-(--round-s)',
    horizontalPadding: '0.5rem',
    button:
      'relative z-10 flex px-6 py-1 rounded-(--round-s) justify-center items-center font-medium text-center whitespace-nowrap transition-colors duration-200 outline-none focus-visible:outline-2 focus-visible:outline-(--primary)',
    count:
      'shrink-0 min-w-5 px-1.5 ml-1.5 rounded-full bg-(--primary-light) text-(--primary) text-xs',
    defaultTone: 'primary',
  },
  segmented: {
    wrapper: 'block',
    list: 'relative grid grid-flow-col auto-cols-fr px-2 py-1 rounded-(--round-xs)',
    indicator: 'top-1 bottom-1 left-2 rounded-(--round-xs)',
    horizontalPadding: '1rem',
    button:
      'relative z-10 flex min-w-0 items-center justify-center gap-1 px-1.5 py-2 whitespace-nowrap rounded-(--round-xs) text-xs font-medium transition-colors duration-200 outline-none focus-visible:outline-2 focus-visible:outline-(--primary)',
    count: 'shrink-0 min-w-5 px-1.5 rounded-full bg-(--primary-light) text-(--primary) text-xs',
    defaultTone: 'neutral',
  },
};

export const TOGGLE_BUTTON_TONES: Record<ToggleButtonTone, ToggleButtonPalette> = {
  primary: {
    list: 'bg-(--primary-light)',
    selected: 'cursor-default text-(--text-primary)',
    idle: 'cursor-pointer text-(--primary)',
  },
  neutral: {
    list: 'bg-(--background)',
    selected: 'cursor-default text-(--primary)',
    idle: 'cursor-pointer text-(--text-secondary) hover:text-(--text-primary)',
  },
};

export const TOGGLE_BUTTON_DEFAULT_VARIANT: ToggleButtonVariant = 'pill';
