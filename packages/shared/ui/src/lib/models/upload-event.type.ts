import type { UploadedFile } from '@crepuscule/core';
import type { UploadProgress } from './upload.interface';

export type UploadPhase = 'preparing' | 'sending' | 'processing' | 'done';

export type UploadProgressEvent = { readonly kind: 'progress'; readonly progress: UploadProgress };

export type UploadDoneEvent<T extends UploadedFile = UploadedFile> = {
  readonly kind: 'done';
  readonly upload: T;
};

export type UploadEvent<T extends UploadedFile = UploadedFile> =
  | UploadProgressEvent
  | UploadDoneEvent<T>;
