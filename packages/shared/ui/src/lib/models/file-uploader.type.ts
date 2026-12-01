import { Observable } from 'rxjs';
import { UploadedFile } from '@crepuscule/core';
import { UploadEvent } from './upload-event.type';

export type FileUploader<T extends UploadedFile = UploadedFile> = (
  file: File
) => Observable<UploadEvent<T>>;
