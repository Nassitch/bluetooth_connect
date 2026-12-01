import { MIME_TYPE_BY_EXTENSION } from '../constants/upload.constant';
import { AttachmentKind } from '../models/attachment.type';
import { splitFilename } from './filename.util';

export const attachmentKind = (mimetype: string): AttachmentKind => {
  if (mimetype.startsWith('image/')) return 'image';
  if (mimetype.startsWith('video/')) return 'video';
  return mimetype === MIME_TYPE_BY_EXTENSION['pdf'] ? 'pdf' : 'document';
};

export const mimetypeFromFilename = (name: string): string =>
  MIME_TYPE_BY_EXTENSION[splitFilename(name).extension.slice(1).toLowerCase()] ?? '';
