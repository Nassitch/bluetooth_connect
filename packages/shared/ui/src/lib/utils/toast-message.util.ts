import { TOAST_STRONG_PATTERN } from '../constants/toast.constant';
import { ToastSegment } from '../models/toast.interface';

export function toastSegments(message: string): ToastSegment[] {
  return message
    .split(TOAST_STRONG_PATTERN)
    .map((text: string, index: number): ToastSegment => ({ text, strong: index % 2 === 1 }))
    .filter((segment: ToastSegment): boolean => segment.text.length > 0);
}
