export const LIST_NAVIGATION_KEYS: readonly string[] = ['ArrowDown', 'ArrowUp', 'Home', 'End'];

export const BIDIRECTIONAL_LIST_KEYS: Readonly<Partial<Record<string, string>>> = {
  ArrowDown: 'ArrowDown',
  ArrowRight: 'ArrowDown',
  ArrowUp: 'ArrowUp',
  ArrowLeft: 'ArrowUp',
  Home: 'Home',
  End: 'End',
};

export const HORIZONTAL_LIST_KEYS: Readonly<Partial<Record<string, string>>> = {
  ArrowRight: 'ArrowDown',
  ArrowLeft: 'ArrowUp',
  Home: 'Home',
  End: 'End',
};
