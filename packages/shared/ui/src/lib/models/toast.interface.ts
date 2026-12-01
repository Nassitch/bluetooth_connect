export type ToastVariant = 'success' | 'error' | 'info' | 'warning';

export interface ToastSegment {
  readonly text: string;
  readonly strong: boolean;
}

export interface ToastOptions {
  readonly duration?: number;
  readonly html?: boolean;
}

export interface ToastType {
  id: number;
  message: string;
  type: ToastVariant;
  duration: number;
  html: boolean;
  segments: readonly ToastSegment[];
}

export interface ToastRegion {
  readonly role: 'status' | 'alert';
  readonly live: 'polite' | 'assertive';
  readonly toasts: readonly ToastType[];
}
