import { DateUtil } from '@crepuscule/core';
import { ToastVariant } from '../models/toast.interface';

export const TOAST_ICON_MAP: Readonly<Record<ToastVariant, string>> = {
  success: 'info',
  info: 'info',
  warning: 'alert',
  error: 'alert',
};

export const TOAST_DURATION_MS: number = DateUtil.getExpirationDurationInSecondsMs(4);

export const TOAST_ALERT_DURATION_MS: number = DateUtil.getExpirationDurationInSecondsMs(8);

export const TOAST_ALERT_VARIANTS: readonly ToastVariant[] = ['warning', 'error'];

export const TOAST_STRONG_PATTERN: RegExp = /<strong>(.*?)<\/strong>/gs;
