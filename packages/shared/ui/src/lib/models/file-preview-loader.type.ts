import { Observable } from 'rxjs';
import { UploadedFile } from '@crepuscule/core';
import { AttachmentSource } from './attachment.type';

export type FilePreviewLoader<T extends AttachmentSource = UploadedFile> = (
  file: T
) => Observable<Blob>;
