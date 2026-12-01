import { ByteUtil } from '@crepuscule/core';
import { UiUploadLabels } from '../config/ui-labels.interface';
import { UNKNOWN_FILE_TYPE } from '../constants/upload.constant';
import { UiFileRule } from '../models/file-rule.interface';
import { FileValidation } from '../models/upload.interface';
import { isCameraPhoto, resolveMimeType } from './file-type.util';

export const acceptAttributeFor = (rules: readonly UiFileRule[]): string =>
  rules.flatMap((rule: UiFileRule): string[] => [...rule.mimeTypes, ...rule.extensions]).join(',');

export const maxFileSizeFor = (rules: readonly UiFileRule[]): number =>
  rules.reduce((largest: number, rule: UiFileRule): number => Math.max(largest, rule.maxSize), 0);

export const validateFile = (
  file: File,
  rules: readonly UiFileRule[],
  labels: UiUploadLabels
): FileValidation => {
  const mimeType: string = resolveMimeType(file);
  const rule: UiFileRule | undefined = rules.find((candidate: UiFileRule): boolean =>
    candidate.mimeTypes.includes(mimeType)
  );
  const allowedTypes: string[] = rules.flatMap((candidate: UiFileRule): string[] => [
    ...candidate.mimeTypes,
  ]);
  const maxSize: number = rule ? rule.maxSize : maxFileSizeFor(rules);
  const type: string = rule ? rule.type : UNKNOWN_FILE_TYPE;

  if (!rule) {
    return { isValid: false, error: labels.unsupportedType(allowedTypes), type, maxSize, allowedTypes };
  }

  if (!isCameraPhoto(mimeType) && file.size > maxSize) {
    return {
      isValid: false,
      error: labels.tooLarge(maxSize / ByteUtil.getMegabytes(1)),
      type,
      maxSize,
      allowedTypes,
    };
  }

  return { isValid: true, type, maxSize, allowedTypes };
};
