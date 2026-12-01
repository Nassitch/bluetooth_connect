import type { UploadedFile } from '@crepuscule/core';
import type { UploadPhase } from './upload-event.type';
import type { BadgeVariantType } from './badge-variant.type';

export interface FileValidation {
  isValid: boolean;
  error?: string;
  type: string;
  maxSize: number;
  allowedTypes: string[];
}

export interface PendingUpload {
  id: string;
  file: File;
}

export interface UploadProgress {
  phase: UploadPhase;
  percent: number;
}

export interface UploadTransfer extends PendingUpload {
  progress: UploadProgress;
}

export interface UploadStatusBadge {
  label: string;
  variant: BadgeVariantType;
}

export interface UploadLimitSplit {
  accepted: File[];
  rejectionMessage: string | null;
}

export interface UploadItemContext {
  $implicit: UploadedFile;
  index: number;
}
