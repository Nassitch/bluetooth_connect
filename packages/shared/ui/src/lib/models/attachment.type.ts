import { UploadedFile } from '@crepuscule/core';

export type AttachmentVariant = 'row' | 'media' | 'inline';

export type AttachmentKind = 'image' | 'video' | 'pdf' | 'document';

export type AttachmentIconOverrides = Readonly<Partial<Record<AttachmentKind, string>>>;

export type AttachmentSource = Pick<UploadedFile, 'originalName' | 'mimetype' | 'createdAt'> &
  Partial<Pick<UploadedFile, 'size'>> & {
    readonly src?: string | null;
    readonly alt?: string;
    readonly width?: number;
    readonly height?: number;
    readonly poster?: string;
  };
