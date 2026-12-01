import {
  computed,
  effect,
  EffectRef,
  inject,
  Resource,
  ResourceParamsStatus,
  Signal,
} from '@angular/core';
import { ToastService } from '../services/toast.service';

export function toastOnError(resource: Resource<unknown>, message: string): EffectRef {
  const toastService: ToastService = inject<ToastService>(ToastService);

  return effect((): void => {
    if (resource.error()) toastService.error(message);
  });
}

export function resourceValue<T>(resource: Resource<T>, fallback: T): Signal<T> {
  return computed((): T => (resource.error() ? fallback : resource.value()));
}

export function requireParams<T>(params: T | null | undefined): T {
  if (params === null || params === undefined) throw ResourceParamsStatus.IDLE;
  return params;
}
