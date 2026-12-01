import { effect, EffectRef, Signal } from '@angular/core';
import { GlobalListeners } from '../models/global-listeners.type';

export function listenWhile(
  active: Signal<boolean>,
  target: () => EventTarget | null,
  listeners: GlobalListeners,
  options?: AddEventListenerOptions
): EffectRef {
  return effect((onCleanup: (cleanup: () => void) => void): void => {
    const eventTarget: EventTarget | null = active() ? target() : null;
    if (!eventTarget) {
      return;
    }
    const entries: [string, (event: Event) => void][] = Object.entries(listeners);
    entries.forEach(([type, listener]: [string, (event: Event) => void]): void =>
      eventTarget.addEventListener(type, listener, options)
    );
    onCleanup((): void =>
      entries.forEach(([type, listener]: [string, (event: Event) => void]): void =>
        eventTarget.removeEventListener(type, listener, options)
      )
    );
  });
}
