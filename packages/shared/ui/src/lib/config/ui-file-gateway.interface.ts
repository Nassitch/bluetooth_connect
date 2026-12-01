import { Observable } from 'rxjs';

export interface UiFileGateway {
  downloadFile(filename: string): Observable<Blob>;
  deleteUpload(id: string): Observable<void>;
  getFileUrl(filename: string): string;
  describeError(error: unknown, fallback: string): string;
}
