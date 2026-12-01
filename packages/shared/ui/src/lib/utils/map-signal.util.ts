import { computed, Signal } from '@angular/core';

export function mapSignal<K, V>(
  signal: Signal<K>,
  map: Map<K, V>,
  defaultValue: V = '' as V
): Signal<V> {
  return computed((): V => map.get(signal()) ?? defaultValue);
}
