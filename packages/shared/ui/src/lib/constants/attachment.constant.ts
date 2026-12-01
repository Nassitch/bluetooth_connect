import { AttachmentKind } from '../models/attachment.type';

export const ATTACHMENT_ICON_BY_KIND: Record<AttachmentKind, string> = {
  image: 'image',
  video: 'play',
  pdf: 'pdf',
  document: 'file',
};

export const ATTACHMENT_GALLERY_PRELOAD_OFFSETS: readonly number[] = [0, 1, -1];
