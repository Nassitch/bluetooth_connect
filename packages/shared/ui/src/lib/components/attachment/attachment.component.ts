import {
  Component,
  computed,
  DestroyRef,
  effect,
  EffectRef,
  inject,
  input,
  InputSignal,
  output,
  OutputEmitterRef,
  Signal,
  signal,
  untracked,
  viewChild,
  WritableSignal,
} from '@angular/core';
import { Observable } from 'rxjs';
import { FileSizePipe } from '../../pipes/file-size.pipe';
import { FullDateTimePipe } from '../../pipes/full-date-time.pipe';
import {
  ATTACHMENT_GALLERY_PRELOAD_OFFSETS,
  ATTACHMENT_ICON_BY_KIND,
} from '../../constants/attachment.constant';
import {
  AttachmentIconOverrides,
  AttachmentKind,
  AttachmentSource,
  AttachmentVariant,
} from '../../models/attachment.type';
import { FilePreviewLoader } from '../../models/file-preview-loader.type';
import { FilenameParts } from '../../models/filename-parts.interface';
import { DropdownComponent, DropdownOption } from '../dropdown/dropdown.component';
import { IconComponent } from '../icon/icon.component';
import { ImageViewerComponent } from '../image-viewer/image-viewer.component';
import { TooltipDirective } from '../../directives/tooltip.directive';
import { UiFileGateway } from '../../config/ui-file-gateway.interface';
import { UI_FILE_GATEWAY } from '../../config/ui-file-gateway.token';
import { attachmentKind } from '../../utils/attachment.util';
import { splitFilename } from '../../utils/filename.util';
import { BlobUrlCache } from '../../utils/blob-url-cache.util';
import { isUploadedFile } from '../../utils/uploaded-file.util';
import { DocumentViewerComponent } from '../document-viewer/document-viewer.component';
import { FileBlobLoader } from '../../models/document-viewer.type';
import { DocumentViewerExtension } from '../../models/document-viewer-extension.interface';
import { UiLabels } from '../../config/ui-labels.interface';
import { UI_LABELS } from '../../config/ui-labels.token';

@Component({
  selector: 'ui-attachment',
  imports: [
    DocumentViewerComponent,
    DropdownComponent,
    IconComponent,
    ImageViewerComponent,
    TooltipDirective,
    FileSizePipe,
    FullDateTimePipe,
  ],
  templateUrl: './attachment.component.html',
  styleUrl: './attachment.component.css',
  host: {
    '[class.overflow-hidden]': "variant() === 'media'",
  },
})
export class AttachmentComponent<T extends AttachmentSource = AttachmentSource> {
  protected readonly labels: UiLabels = inject<UiLabels>(UI_LABELS);

  private readonly fileGateway: UiFileGateway = inject<UiFileGateway>(UI_FILE_GATEWAY);

  public readonly file: InputSignal<T> = input.required<T>();
  public readonly variant: InputSignal<AttachmentVariant> = input<AttachmentVariant>('row');
  public readonly disabled: InputSignal<boolean> = input<boolean>(false);
  public readonly removable: InputSignal<boolean> = input<boolean>(true);
  public readonly downloadable: InputSignal<boolean> = input<boolean>(false);
  public readonly cover: InputSignal<boolean> = input<boolean>(false);
  public readonly priority: InputSignal<boolean> = input<boolean>(false);
  public readonly iconOverrides: InputSignal<AttachmentIconOverrides> =
    input<AttachmentIconOverrides>({});
  public readonly previewLoader: InputSignal<FilePreviewLoader<T> | null> =
    input<FilePreviewLoader<T> | null>(null);
  public readonly siblings: InputSignal<readonly T[]> = input<readonly T[]>([]);
  public readonly viewerExtension: InputSignal<DocumentViewerExtension | null> =
    input<DocumentViewerExtension | null>(null);

  public readonly remove: OutputEmitterRef<void> = output<void>();
  public readonly download: OutputEmitterRef<void> = output<void>();

  private readonly documentViewer: Signal<DocumentViewerComponent | undefined> =
    viewChild<DocumentViewerComponent>('documentViewer');

  protected readonly galleryIndex: WritableSignal<number | null> = signal<number | null>(null);
  protected readonly viewerRequested: WritableSignal<boolean> = signal<boolean>(false);
  private readonly viewerOpenPending: WritableSignal<boolean> = signal<boolean>(false);

  protected readonly kind: Signal<AttachmentKind> = computed((): AttachmentKind =>
    attachmentKind(this.file().mimetype)
  );

  protected readonly iconName: Signal<string> = computed(
    (): string => this.iconOverrides()[this.kind()] ?? ATTACHMENT_ICON_BY_KIND[this.kind()]
  );

  protected readonly alt: Signal<string> = computed(
    (): string => this.file().alt ?? this.file().originalName
  );

  protected readonly nameParts: Signal<FilenameParts> = computed((): FilenameParts =>
    splitFilename(this.file().originalName)
  );

  protected readonly videoSrc: Signal<string | null> = computed((): string | null =>
    this.kind() === 'video' ? (this.file().src ?? null) : null
  );

  protected readonly imageSrc: Signal<string | null> = computed((): string | null =>
    this.kind() === 'image' ? (this.file().src ?? null) : (this.file().poster ?? null)
  );

  protected readonly aspectRatio: Signal<string | null> = computed((): string | null => {
    const { width, height }: AttachmentSource = this.file();
    return width && height ? `${width} / ${height}` : null;
  });

  protected readonly mediaClass: Signal<string> = computed((): string =>
    this.cover() ? 'block h-full w-full object-cover' : 'block h-auto w-full'
  );

  protected readonly gallery: Signal<readonly T[]> = computed((): readonly T[] => {
    const images: readonly T[] = this.siblings().filter(
      (sibling: T): boolean => attachmentKind(sibling.mimetype) === 'image'
    );
    return images.includes(this.file()) ? images : [this.file()];
  });

  protected readonly galleryFile: Signal<T | null> = computed((): T | null => {
    const index: number | null = this.galleryIndex();
    return index === null ? null : (this.gallery()[index] ?? null);
  });

  private readonly blobLoader: Signal<FileBlobLoader | null> = computed(
    (): FileBlobLoader | null => this.loaderOf(this.file())
  );

  protected readonly documentLoader: Signal<FileBlobLoader | null> = computed(
    (): FileBlobLoader | null => (this.kind() === 'pdf' ? this.blobLoader() : null)
  );

  protected readonly actions: Signal<DropdownOption[]> = computed((): DropdownOption[] => [
    ...(this.kind() === 'image'
      ? [
          {
            label: this.labels.attachment.details,
            value: 'details',
            icon: 'view',
            action: (): void => this.openDetails(),
          },
        ]
      : []),
    ...(this.documentLoader()
      ? [
          {
            label: this.labels.attachment.view,
            value: 'view',
            icon: 'view',
            action: (): void => this.openViewer(),
          },
        ]
      : []),
    ...(this.downloadable()
      ? [
          {
            label: this.labels.attachment.download,
            value: 'download',
            icon: 'download',
            action: (): void => this.download.emit(),
          },
        ]
      : []),
    ...(this.removable()
      ? [
          {
            label: this.labels.attachment.remove,
            value: 'remove',
            icon: 'delete',
            danger: true,
            disabled: this.disabled(),
            action: (): void => this.remove.emit(),
          },
        ]
      : []),
  ]);

  private readonly previewCache: BlobUrlCache<T> = new BlobUrlCache<T>();

  protected readonly previewUrl: Signal<string | undefined> = computed(
    (): string | undefined => {
      const file: T | null = this.galleryFile();
      return file ? this.previewCache.url(file) : undefined;
    }
  );

  protected readonly previewLoading: Signal<boolean> = computed((): boolean => {
    const file: T | null = this.galleryFile();
    return file !== null && this.loaderOf(file) !== null && !this.previewCache.isSettled(file);
  });

  private readonly previewPreloadEffect: EffectRef = effect((): void => {
    const index: number | null = this.galleryIndex();
    const gallery: readonly T[] = this.gallery();
    untracked((): void => {
      if (index === null) {
        this.previewCache.clear();
        return;
      }
      ATTACHMENT_GALLERY_PRELOAD_OFFSETS.forEach((offset: number): void => {
        const file: T | undefined = gallery[index + offset];
        const loader: FileBlobLoader | null = file ? this.loaderOf(file) : null;
        if (file && loader) {
          this.previewCache.load(file, loader);
        }
      });
    });
  });

  private readonly viewerOpenEffect: EffectRef = effect((): void => {
    const viewer: DocumentViewerComponent | undefined = this.documentViewer();
    if (viewer && this.viewerOpenPending()) {
      this.viewerOpenPending.set(false);
      untracked((): void => viewer.open());
    }
  });

  constructor() {
    inject<DestroyRef>(DestroyRef).onDestroy((): void => this.previewCache.clear());
  }

  private openViewer(): void {
    this.viewerRequested.set(true);
    this.viewerOpenPending.set(true);
  }

  protected showGalleryAt(index: number): void {
    this.galleryIndex.set(index);
  }

  protected closeGallery(): void {
    this.galleryIndex.set(null);
  }

  private openDetails(): void {
    this.galleryIndex.set(this.gallery().indexOf(this.file()));
  }

  private loaderOf(file: T): FileBlobLoader | null {
    const loader: FilePreviewLoader<T> | null = this.previewLoader();
    if (loader) {
      return (): Observable<Blob> => loader(file);
    }
    return isUploadedFile(file)
      ? (): Observable<Blob> => this.fileGateway.downloadFile(file.filename)
      : null;
  }
}
