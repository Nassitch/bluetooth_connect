export const TOOLTIP_VIEWPORT_MARGIN: number = 8;

export const TOOLTIP_HOST_OFFSET: number = 8;

export const TOOLTIP_MIN_WIDTH: number = 120;

export const TOOLTIP_ENTER_ANIMATION_DURATION_MS: number = 150;

export const TOOLTIP_ENTER_ANIMATION_OFFSET: number = 4;

export const TOOLTIP_STYLES: Readonly<Record<string, string>> = {
  position: 'fixed',
  top: '0',
  left: '0',
  'background-color': 'var(--background-light)',
  color: 'var(--text-primary)',
  padding: '0.30rem 0.75rem',
  'border-radius': '1rem',
  'border-width': '1px',
  'border-color': 'var(--glace-light)',
  'font-size': '0.875rem',
  'z-index': '9999',
  width: 'max-content',
  'max-width': 'min(20rem, calc(100vw - 2rem))',
  'white-space': 'normal',
  'overflow-wrap': 'break-word',
  'pointer-events': 'none',
};
