import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { UiFileGateway } from '@crepuscule/ui';

@Injectable({
  providedIn: 'root',
})
export class ShowcaseFileGateway implements UiFileGateway {
  public downloadFile(filename: string): Observable<Blob> {
    return throwError((): Error => new Error(`No remote storage for ${filename}`));
  }

  public deleteUpload(): Observable<void> {
    return of(undefined);
  }

  public getFileUrl(filename: string): string {
    return filename;
  }

  public describeError(_error: unknown, fallback: string): string {
    return fallback;
  }
}
