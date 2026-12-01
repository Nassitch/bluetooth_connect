import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Observable, Subject } from 'rxjs';
import { UploadedFile } from '@crepuscule/core';
import { UI_LABELS_FR } from '../../config/ui-labels.constant';
import { provideFileTesting, UPLOADED_FILE_FIXTURE } from '../../testing/file-gateway.fixture';

import { UploadComponent } from './upload.component';
import { FileDropzoneComponent } from '../file-dropzone/file-dropzone.component';
import { UploadEvent } from '../../models/upload-event.type';
import { FileUploader } from '../../models/file-uploader.type';
import { uploadProgressEvent } from '../../utils/upload-event.util';
import { UPLOAD_PROCESSING_PROGRESS } from '../../constants/upload.constant';

describe('UploadComponent', () => {
  let component: UploadComponent;
  let fixture: ComponentFixture<UploadComponent>;
  let events: Subject<UploadEvent>;

  const photo: File = new File(['photo'], 'facade.jpg', { type: 'image/jpeg' });
  const uploaded: UploadedFile = UPLOADED_FILE_FIXTURE;
  const uploader: FileUploader = (): Observable<UploadEvent> => events.asObservable();

  const query = (selector: string): HTMLElement | null =>
    fixture.nativeElement.querySelector(selector);
  const selectFiles = async (files: File[]): Promise<void> => {
    const dropzone: FileDropzoneComponent = fixture.debugElement.query(
      By.directive(FileDropzoneComponent)
    ).componentInstance;
    dropzone.filesSelected.emit(files);
    await fixture.whenStable();
  };

  beforeEach(async () => {
    events = new Subject<UploadEvent>();

    await TestBed.configureTestingModule({
      imports: [UploadComponent],
      providers: [provideFileTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(UploadComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('profiles', ['image']);
    fixture.componentRef.setInput('uploader', uploader);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show the file as pending while it is being uploaded', async () => {
    await selectFiles([photo]);

    expect(query('ui-attachment .upload-status')?.textContent).toContain(
      UI_LABELS_FR.upload.pending
    );
  });

  it('should fill the dropzone with the sent percentage', async () => {
    await selectFiles([photo]);

    events.next(uploadProgressEvent({ phase: 'sending', percent: 37 }));
    await fixture.whenStable();

    expect(query('.dropzone-progress')?.textContent).toContain('37 %');
    expect(query('.dropzone-fill')?.style.height).toBe('37%');
  });

  it('should tell the server is checking the file once fully sent', async () => {
    await selectFiles([photo]);

    events.next(uploadProgressEvent(UPLOAD_PROCESSING_PROGRESS));
    await fixture.whenStable();

    expect(query('.dropzone-progress')?.textContent).toContain(UI_LABELS_FR.upload.phases.processing);
    expect(query('ui-attachment .upload-status')).not.toBeNull();
  });

  it('should replace the pending file by the uploaded file once done', async () => {
    await selectFiles([photo]);

    events.next({ kind: 'done', upload: uploaded });
    events.complete();
    await fixture.whenStable();

    expect(query('.upload-status')).toBeNull();
    expect(query('.dropzone-fill')).toBeNull();
    expect(component.files().map((file: UploadedFile): string => file.id)).toEqual(['upload-id']);
  });

  it('should drop the pending file of a failed upload', async () => {
    await selectFiles([photo]);

    events.error(new Error('network'));
    await fixture.whenStable();

    expect(query('.upload-status')).toBeNull();
    expect(query('.dropzone-fill')).toBeNull();
    expect(component.files()).toEqual([]);
  });
});
