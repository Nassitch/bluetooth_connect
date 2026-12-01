import { EnvironmentProviders, Provider } from '@angular/core';
import { Observable, of } from 'rxjs';
import { UploadedFile } from '@crepuscule/core';
import { provideUi } from '../config/provide-ui';
import { UiFileGateway } from '../config/ui-file-gateway.interface';
import { UI_FILE_GATEWAY } from '../config/ui-file-gateway.token';
import { UiFileRule } from '../models/file-rule.interface';

export const FILE_RULES_FIXTURE: Readonly<Record<string, UiFileRule>> = {
  image: {
    type: 'image',
    mimeTypes: ['image/jpeg', 'image/png'],
    extensions: ['.jpg', '.jpeg', '.png'],
    maxSize: 1024,
  },
  document: {
    type: 'document',
    mimeTypes: ['application/pdf'],
    extensions: ['.pdf'],
    maxSize: 1024,
  },
};

export const FILE_GATEWAY_STUB: UiFileGateway = {
  downloadFile: (): Observable<Blob> => of(new Blob()),
  deleteUpload: (): Observable<void> => of(undefined),
  getFileUrl: (filename: string): string => `files/${filename}`,
  describeError: (_error: unknown, fallback: string): string => fallback,
};

export const UPLOADED_FILE_FIXTURE: UploadedFile = {
  id: 'upload-id',
  originalName: 'facade.jpg',
  filename: 'stored-facade.jpg',
  mimetype: 'image/jpeg',
  size: 5,
  createdAt: '2026-10-26T10:00:00.000Z',
};

export const provideFileTesting = (): (Provider | EnvironmentProviders)[] => [
  provideUi({ fileRules: FILE_RULES_FIXTURE }),
  { provide: UI_FILE_GATEWAY, useValue: FILE_GATEWAY_STUB },
];
