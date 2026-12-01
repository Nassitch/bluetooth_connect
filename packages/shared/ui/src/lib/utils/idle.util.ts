export const runWhenIdle = (
  view: Window,
  callback: () => void,
  timeoutMs: number
): (() => void) => {
  if ('requestIdleCallback' in view) {
    const handle: number = view.requestIdleCallback(callback, { timeout: timeoutMs });
    return (): void => view.cancelIdleCallback(handle);
  }

  const timer: ReturnType<typeof setTimeout> = setTimeout(callback);
  return (): void => clearTimeout(timer);
};
