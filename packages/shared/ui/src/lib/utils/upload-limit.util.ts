import { UiUploadLabels } from '../config/ui-labels.interface';
import { UploadLimitSplit } from '../models/upload.interface';

export function splitUploadLimit(
  files: File[],
  max: number,
  count: number,
  labels: UiUploadLabels
): UploadLimitSplit {
  const remaining: number = Math.max(max - count, 0);
  const skipped: number = files.length - remaining;

  return {
    accepted: files.slice(0, remaining),
    rejectionMessage: skipped > 0 ? labels.limitReached(max, skipped) : null,
  };
}
