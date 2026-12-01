import { UploadedFile } from '@crepuscule/core';
import { AttachmentSource } from '../models/attachment.type';

export const isUploadedFile = (file: AttachmentSource): file is UploadedFile =>
  'id' in file && 'filename' in file;
