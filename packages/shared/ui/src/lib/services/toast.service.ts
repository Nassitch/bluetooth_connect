import { Injectable, Signal, signal, WritableSignal } from '@angular/core';
import { ToastOptions, ToastType, ToastVariant } from '../models/toast.interface';
import { ToastTimer } from '../models/toast-timer.interface';
import {
  TOAST_ALERT_DURATION_MS,
  TOAST_ALERT_VARIANTS,
  TOAST_DURATION_MS,
} from '../constants/toast.constant';
import { toastSegments } from '../utils/toast-message.util';

@Injectable({
  providedIn: 'root',
})
export class ToastService {
  private readonly toastList: WritableSignal<ToastType[]> = signal<ToastType[]>([]);
  private readonly timers: Map<number, ToastTimer> = new Map<number, ToastTimer>();
  private nextId: number = 0;

  public readonly toasts: Signal<ToastType[]> = this.toastList.asReadonly();

  public success(message: string, options?: ToastOptions | number): void {
    this.addToast(message, 'success', options);
  }

  public info(message: string, options?: ToastOptions | number): void {
    this.addToast(message, 'info', options);
  }

  public warning(message: string, options?: ToastOptions | number): void {
    this.addToast(message, 'warning', options);
  }

  public error(message: string, options?: ToastOptions | number): void {
    this.addToast(message, 'error', options);
  }

  public isAlert(toast: ToastType): boolean {
    return TOAST_ALERT_VARIANTS.includes(toast.type);
  }

  public dismiss(id: number): void {
    this.clearTimer(id);
    this.timers.delete(id);
    this.toastList.update((toasts: ToastType[]): ToastType[] =>
      toasts.filter((toast: ToastType): boolean => toast.id !== id)
    );
  }

  public pause(id: number): void {
    const timer: ToastTimer | undefined = this.timers.get(id);
    if (!timer || timer.handle === null) {
      return;
    }
    this.clearTimer(id);
    timer.remaining -= Date.now() - timer.startedAt;
  }

  public resume(id: number): void {
    const timer: ToastTimer | undefined = this.timers.get(id);
    if (!timer || timer.handle !== null) {
      return;
    }
    this.schedule(id, timer);
  }

  private addToast(message: string, type: ToastVariant, options?: ToastOptions | number): void {
    const settings: ToastOptions = typeof options === 'number' ? { duration: options } : (options ?? {});
    const defaultDuration: number = TOAST_ALERT_VARIANTS.includes(type)
      ? TOAST_ALERT_DURATION_MS
      : TOAST_DURATION_MS;
    this.nextId += 1;
    const toast: ToastType = {
      id: this.nextId,
      message,
      type,
      duration: settings.duration ?? defaultDuration,
      html: settings.html ?? false,
      segments: toastSegments(message),
    };

    this.toastList.update((toasts: ToastType[]): ToastType[] => [...toasts, toast]);

    if (toast.duration > 0) {
      this.schedule(toast.id, { handle: null, startedAt: 0, remaining: toast.duration });
    }
  }

  private schedule(id: number, timer: ToastTimer): void {
    timer.startedAt = Date.now();
    timer.handle = setTimeout((): void => this.dismiss(id), timer.remaining);
    this.timers.set(id, timer);
  }

  private clearTimer(id: number): void {
    const timer: ToastTimer | undefined = this.timers.get(id);
    if (timer && timer.handle !== null) {
      clearTimeout(timer.handle);
      timer.handle = null;
    }
  }
}
