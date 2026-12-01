import { HttpEvent, HttpEventType } from '@angular/common/http';
import { filter, map, OperatorFunction, pipe } from 'rxjs';
import { UploadedFile } from '@crepuscule/core';
import { UploadDoneEvent, UploadEvent, UploadProgressEvent } from '../models/upload-event.type';
import { UploadProgress, UploadTransfer } from '../models/upload.interface';
import {
  UPLOAD_PERCENT_SCALE,
  UPLOAD_PREPARING_PROGRESS,
  UPLOAD_PROCESSING_PROGRESS,
} from '../constants/upload.constant';

export function uploadProgressEvent(progress: UploadProgress): UploadProgressEvent {
  return { kind: 'progress', progress };
}

export function toUploadEvent<T extends UploadedFile>(event: HttpEvent<T>): UploadEvent<T> | null {
  switch (event.type) {
    case HttpEventType.Sent:
      return uploadProgressEvent({ phase: 'sending', percent: 0 });
    case HttpEventType.UploadProgress: {
      const percent: number = event.total
        ? Math.round((event.loaded / event.total) * UPLOAD_PERCENT_SCALE)
        : 0;
      return uploadProgressEvent(
        percent >= UPLOAD_PERCENT_SCALE ? UPLOAD_PROCESSING_PROGRESS : { phase: 'sending', percent }
      );
    }
    case HttpEventType.Response:
      return event.body ? { kind: 'done', upload: event.body } : null;
    default:
      return null;
  }
}

export function overallUploadProgress(transfers: UploadTransfer[]): UploadProgress | null {
  if (transfers.length === 0) {
    return null;
  }

  const weights: number[] = transfers.map(({ file }: UploadTransfer): number =>
    Math.max(file.size, 1)
  );
  const totalWeight: number = weights.reduce((sum: number, weight: number): number => sum + weight);
  const sentWeight: number = transfers.reduce(
    (sum: number, { progress }: UploadTransfer, index: number): number =>
      sum + progress.percent * weights[index],
    0
  );
  const percent: number = Math.round(sentWeight / totalWeight);

  if (transfers.every(({ progress }: UploadTransfer): boolean => progress.phase === 'preparing')) {
    return UPLOAD_PREPARING_PROGRESS;
  }

  return percent >= UPLOAD_PERCENT_SCALE
    ? UPLOAD_PROCESSING_PROGRESS
    : { phase: 'sending', percent };
}

export function completedUpload<T extends UploadedFile = UploadedFile>(): OperatorFunction<
  UploadEvent<T>,
  T
> {
  return pipe(
    filter((event: UploadEvent<T>): event is UploadDoneEvent<T> => event.kind === 'done'),
    map((event: UploadDoneEvent<T>): T => event.upload)
  );
}
