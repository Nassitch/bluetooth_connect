import { CAMERA_PHOTO_MIME_TYPES, MIME_TYPE_BY_EXTENSION } from '../constants/upload.constant';

export const resolveMimeType = (file: File): string => {
  if (file.type) {
    return file.type.toLowerCase();
  }

  const extension: string = file.name.split('.').pop()?.toLowerCase() ?? '';

  return MIME_TYPE_BY_EXTENSION[extension] ?? '';
};

export const isCameraPhoto = (mimeType: string): boolean =>
  CAMERA_PHOTO_MIME_TYPES.includes(mimeType);
