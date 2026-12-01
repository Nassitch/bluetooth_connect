import {
  Component,
  computed,
  inject,
  input,
  InputSignal,
  model,
  ModelSignal,
  Signal,
  signal,
  TemplateRef,
  WritableSignal,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import {
  catchError,
  EMPTY,
  finalize,
  from,
  mergeMap,
  Observable,
  of,
  tap,
  throwError,
  toArray,
} from 'rxjs';
import { UploadedFile } from '@crepuscule/core';
import {
  UPLOAD_CONCURRENCY,
  UPLOAD_DONE_PROGRESS,
  UPLOAD_PREPARING_PROGRESS,
  UPLOAD_VARIANT_BY_PHASE,
} from '../../constants/upload.constant';
import { UiFileGateway } from '../../config/ui-file-gateway.interface';
import { UI_FILE_GATEWAY } from '../../config/ui-file-gateway.token';
import { UploadPhase } from '../../models/upload-event.type';
import { UploadStatusBadge } from '../../models/upload.interface';
import { BadgeComponent } from '../badge/badge.component';
import { ButtonColorType } from '../../models/button-color.type';
import { ToastService } from '../../services/toast.service';
import { FileUploader } from '../../models/file-uploader.type';
import { FilePreviewLoader } from '../../models/file-preview-loader.type';
import { UploadEvent } from '../../models/upload-event.type';
import { completedUpload, overallUploadProgress } from '../../utils/upload-event.util';
import { splitUploadLimit } from '../../utils/upload-limit.util';
import { FileDropzoneComponent } from '../file-dropzone/file-dropzone.component';
import { FileDropzoneVariant } from '../../models/file-dropzone.type';
import { AttachmentComponent } from '../attachment/attachment.component';
import {
  PendingUpload,
  UploadItemContext,
  UploadLimitSplit,
  UploadProgress,
  UploadTransfer,
} from '../../models/upload.interface';
import { UiLabels } from '../../config/ui-labels.interface';
import { UI_LABELS } from '../../config/ui-labels.token';

@Component({
  selector: 'ui-upload',
  imports: [NgTemplateOutlet, FileDropzoneComponent, AttachmentComponent, BadgeComponent],
  templateUrl: './upload.component.html',
  styleUrl: './upload.component.css',
})
export class UploadComponent {
  private readonly labels: UiLabels = inject<UiLabels>(UI_LABELS);

  private readonly fileGateway: UiFileGateway = inject<UiFileGateway>(UI_FILE_GATEWAY);
  private readonly toast: ToastService = inject<ToastService>(ToastService);

  public readonly files: ModelSignal<UploadedFile[]> = model<UploadedFile[]>([]);
  public readonly profiles: InputSignal<readonly string[]> = input.required<readonly string[]>();
  public readonly uploader: InputSignal<FileUploader | null> = input<FileUploader | null>(null);
  public readonly deferred: InputSignal<boolean> = input<boolean>(false);
  public readonly maxCount: InputSignal<number | null> = input<number | null>(null);
  public readonly variant: InputSignal<FileDropzoneVariant> = input<FileDropzoneVariant>('zone');
  public readonly label: InputSignal<string> = input<string>(this.labels.upload.browse);
  public readonly hint: InputSignal<string> = input<string>('');
  public readonly emptyLabel: InputSignal<string> = input<string>('');
  public readonly buttonColor: InputSignal<ButtonColorType> =
    input<ButtonColorType>('secondary-dark');
  public readonly disabled: InputSignal<boolean> = input<boolean>(false);
  public readonly gallery: InputSignal<boolean> = input<boolean>(false);
  public readonly itemTemplate: InputSignal<TemplateRef<UploadItemContext> | null> =
    input<TemplateRef<UploadItemContext> | null>(null);

  protected readonly uploading: WritableSignal<boolean> = signal<boolean>(false);
  private readonly pending: WritableSignal<PendingUpload[]> = signal<PendingUpload[]>([]);
  private readonly transfers: WritableSignal<UploadTransfer[]> = signal<UploadTransfer[]>([]);

  protected readonly progressById: Signal<ReadonlyMap<string, UploadProgress>> = computed(
    (): ReadonlyMap<string, UploadProgress> =>
      new Map<string, UploadProgress>(
        this.transfers().map(({ id, progress }: UploadTransfer): [string, UploadProgress] => [
          id,
          progress,
        ])
      )
  );

  protected readonly overallProgress: Signal<UploadProgress | null> = computed(
    (): UploadProgress | null => overallUploadProgress(this.transfers())
  );

  protected readonly statusByPhase: Readonly<Record<UploadPhase, UploadStatusBadge>> = {
    preparing: { label: this.labels.upload.pending, variant: UPLOAD_VARIANT_BY_PHASE.preparing },
    sending: { label: this.labels.upload.pending, variant: UPLOAD_VARIANT_BY_PHASE.sending },
    processing: { label: this.labels.upload.pending, variant: UPLOAD_VARIANT_BY_PHASE.processing },
    done: { label: this.labels.upload.sent, variant: UPLOAD_VARIANT_BY_PHASE.done },
  };

  protected readonly items: Signal<UploadedFile[]> = computed((): UploadedFile[] =>
    this.deferred()
      ? this.pending().map((pending: PendingUpload): UploadedFile => this._toLocalFile(pending))
      : [
          ...this.files(),
          ...this.transfers().map((transfer: UploadTransfer): UploadedFile =>
            this._toLocalFile(transfer)
          ),
        ]
  );

  protected readonly localPreviewLoader: FilePreviewLoader = (
    file: UploadedFile
  ): Observable<Blob> => {
    const local: PendingUpload | undefined = [...this.pending(), ...this.transfers()].find(
      ({ id }: PendingUpload): boolean => id === file.id
    );
    return local ? of(local.file) : throwError((): Error => new Error('Local file not found'));
  };

  protected readonly isFull: Signal<boolean> = computed((): boolean => {
    const max: number | null = this.maxCount();
    return max !== null && this.items().length >= max;
  });

  public uploadPending<T extends UploadedFile>(uploader: FileUploader<T>): Observable<T[]> {
    const pending: PendingUpload[] = this.pending();
    if (pending.length === 0) {
      return of([]);
    }

    return this._uploadAll<T>(pending, uploader).pipe(
      toArray(),
      tap((): void => this.pending.set([]))
    );
  }

  protected onFilesSelected(files: File[]): void {
    const accepted: PendingUpload[] = this._withinLimit(files).map((file: File): PendingUpload => ({
      id: crypto.randomUUID(),
      file,
    }));
    if (accepted.length === 0) {
      return;
    }

    if (this.deferred()) {
      this.pending.update((current: PendingUpload[]): PendingUpload[] => [...current, ...accepted]);
      return;
    }

    const uploader: FileUploader | null = this.uploader();
    if (!uploader) {
      return;
    }

    this._uploadAll(accepted, uploader).subscribe((upload: UploadedFile): void =>
      this.files.update((current: UploadedFile[]): UploadedFile[] => [...current, upload])
    );
  }

  protected removeItem(id: string): void {
    if (this.deferred()) {
      this.pending.update((current: PendingUpload[]): PendingUpload[] =>
        current.filter((pending: PendingUpload): boolean => pending.id !== id)
      );
      return;
    }

    this.fileGateway.deleteUpload(id).subscribe({
      next: (): void =>
        this.files.update((current: UploadedFile[]): UploadedFile[] =>
          current.filter((file: UploadedFile): boolean => file.id !== id)
        ),
      error: (error: unknown): void =>
        this._notifyError(error, this.labels.upload.removeError),
    });
  }

  private _uploadAll<T extends UploadedFile>(
    entries: PendingUpload[],
    uploader: FileUploader<T>
  ): Observable<T> {
    this.uploading.set(true);
    this.transfers.update((current: UploadTransfer[]): UploadTransfer[] => [
      ...current,
      ...entries.map((entry: PendingUpload): UploadTransfer => ({
        ...entry,
        progress: UPLOAD_PREPARING_PROGRESS,
      })),
    ]);

    return from(entries).pipe(
      mergeMap(
        ({ id, file }: PendingUpload): Observable<T> =>
          uploader(file).pipe(
            tap((event: UploadEvent<T>): void => {
              if (event.kind === 'progress') {
                this._setProgress(id, event.progress);
              }
            }),
            completedUpload<T>(),
            tap((): void => this._completeTransfer(id)),
            catchError((error: unknown): Observable<never> => {
              this._removeTransfers([id]);
              this._notifyError(error, this.labels.upload.sendError(file.name));
              return EMPTY;
            })
          ),
        UPLOAD_CONCURRENCY
      ),
      finalize((): void => {
        this.uploading.set(false);
        this._removeTransfers(entries.map(({ id }: PendingUpload): string => id));
      })
    );
  }

  private _setProgress(id: string, progress: UploadProgress): void {
    this.transfers.update((current: UploadTransfer[]): UploadTransfer[] =>
      current.map((transfer: UploadTransfer): UploadTransfer =>
        transfer.id === id ? { ...transfer, progress } : transfer
      )
    );
  }

  private _completeTransfer(id: string): void {
    if (this.deferred()) {
      this._setProgress(id, UPLOAD_DONE_PROGRESS);
      return;
    }

    this._removeTransfers([id]);
  }

  private _removeTransfers(ids: string[]): void {
    this.transfers.update((current: UploadTransfer[]): UploadTransfer[] =>
      current.filter((transfer: UploadTransfer): boolean => !ids.includes(transfer.id))
    );
  }

  private _toLocalFile({ id, file }: PendingUpload): UploadedFile {
    return {
      id,
      originalName: file.name,
      filename: file.name,
      size: file.size,
      mimetype: file.type,
    };
  }

  private _withinLimit(files: File[]): File[] {
    const max: number | null = this.maxCount();
    if (max === null) {
      return files;
    }

    const { accepted, rejectionMessage }: UploadLimitSplit = splitUploadLimit(
      files,
      max,
      this.items().length,
      this.labels.upload
    );
    if (rejectionMessage) {
      this.toast.error(rejectionMessage);
    }
    return accepted;
  }

  private _notifyError(error: unknown, fallback: string): void {
    this.toast.error(this.fileGateway.describeError(error, fallback));
  }
}
