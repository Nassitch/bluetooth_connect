import { BadgeVariantType } from '../models/badge-variant.type';
import { UploadProgress } from '../models/upload.interface';
import { UploadPhase } from '../models/upload-event.type';

export const UNKNOWN_FILE_TYPE: string = 'unknown';

export const CAMERA_PHOTO_MIME_TYPES: string[] = ['image/jpeg', 'image/heic', 'image/heif'];

export const MIME_TYPE_BY_EXTENSION: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  heic: 'image/heic',
  heif: 'image/heif',
  pdf: 'application/pdf',
};

export const NORMALIZED_PHOTO_MIME_TYPE: string = 'image/jpeg';

export const NORMALIZED_PHOTO_EXTENSION: string = '.jpg';

export const NORMALIZED_PHOTO_QUALITY: number = 0.9;

export const NORMALIZED_PHOTO_MAX_DIMENSION: number = 2048;

export const UPLOAD_CONCURRENCY: number = 3;

export const UPLOAD_PERCENT_SCALE: number = 100;

export const UPLOAD_PREPARING_PROGRESS: UploadProgress = { phase: 'preparing', percent: 0 };

export const UPLOAD_PROCESSING_PROGRESS: UploadProgress = {
  phase: 'processing',
  percent: UPLOAD_PERCENT_SCALE,
};

export const UPLOAD_DONE_PROGRESS: UploadProgress = {
  phase: 'done',
  percent: UPLOAD_PERCENT_SCALE,
};

export const UPLOAD_PENDING_VARIANT: BadgeVariantType = 'warning';

export const UPLOAD_VARIANT_BY_PHASE: Readonly<Record<UploadPhase, BadgeVariantType>> = {
  preparing: UPLOAD_PENDING_VARIANT,
  sending: UPLOAD_PENDING_VARIANT,
  processing: UPLOAD_PENDING_VARIANT,
  done: 'success',
};
