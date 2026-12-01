import {
  Component,
  computed,
  ElementRef,
  inject,
  input,
  InputSignal,
  output,
  OutputEmitterRef,
  signal,
  Signal,
  viewChild,
  WritableSignal,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { ButtonColorType } from '../../models/button-color.type';
import { ButtonComponent } from '../button/button.component';
import { IconComponent } from '../icon/icon.component';
import { SpinnerComponent } from '../spinner/spinner.component';
import { ToastService } from '../../services/toast.service';
import { FileValidation, UploadProgress } from '../../models/upload.interface';
import { UPLOAD_PERCENT_SCALE } from '../../constants/upload.constant';
import { UiConfig } from '../../config/ui-config.interface';
import { UI_CONFIG } from '../../config/ui-config.token';
import { UiFileRule } from '../../models/file-rule.interface';
import { acceptAttributeFor, validateFile } from '../../utils/file-validation.util';
import { FileDropzoneVariant } from '../../models/file-dropzone.type';
import { UiLabels } from '../../config/ui-labels.interface';
import { UI_LABELS } from '../../config/ui-labels.token';

@Component({
  selector: 'ui-file-dropzone',
  imports: [NgTemplateOutlet, ButtonComponent, IconComponent, SpinnerComponent],
  templateUrl: './file-dropzone.component.html',
  styleUrl: './file-dropzone.component.css',
})
export class FileDropzoneComponent {
  protected readonly labels: UiLabels = inject<UiLabels>(UI_LABELS);

  private readonly config: UiConfig = inject<UiConfig>(UI_CONFIG);
  private readonly toast: ToastService = inject<ToastService>(ToastService);

  public readonly profiles: InputSignal<readonly string[]> = input.required<readonly string[]>();
  public readonly variant: InputSignal<FileDropzoneVariant> = input<FileDropzoneVariant>('zone');
  public readonly label: InputSignal<string> = input<string>(this.labels.upload.browse);
  public readonly hint: InputSignal<string> = input<string>('');
  public readonly buttonColor: InputSignal<ButtonColorType> =
    input<ButtonColorType>('secondary-dark');
  public readonly disabled: InputSignal<boolean> = input<boolean>(false);
  public readonly loading: InputSignal<boolean> = input<boolean>(false);
  public readonly multiple: InputSignal<boolean> = input<boolean>(false);
  public readonly progress: InputSignal<UploadProgress | null> = input<UploadProgress | null>(null);

  public readonly filesSelected: OutputEmitterRef<File[]> = output<File[]>();

  private readonly rules: Signal<readonly UiFileRule[]> = computed((): readonly UiFileRule[] =>
    this.profiles()
      .map((profile: string): UiFileRule | undefined => this.config.fileRules[profile])
      .filter((rule: UiFileRule | undefined): rule is UiFileRule => !!rule)
  );

  protected readonly accept: Signal<string> = computed((): string =>
    acceptAttributeFor(this.rules())
  );
  protected readonly isCompact: Signal<boolean> = computed(
    (): boolean => this.variant() === 'compact'
  );
  protected readonly dropLabel: Signal<string> = computed((): string =>
    this.multiple() ? this.labels.upload.dropFiles : this.labels.upload.dropFile
  );
  protected readonly isDragging: WritableSignal<boolean> = signal<boolean>(false);
  protected readonly percent: Signal<number> = computed(
    (): number => this.progress()?.percent ?? 0
  );
  protected readonly progressLabel: Signal<string> = computed((): string => {
    const progress: UploadProgress | null = this.progress();
    return progress ? this.labels.upload.phases[progress.phase] : '';
  });
  protected readonly percentScale: number = UPLOAD_PERCENT_SCALE;
  protected readonly zoneClass: Signal<string> = computed((): string => {
    if (this.isDragging()) {
      return 'border-(--primary) bg-(--primary-light)';
    }
    return this.progress()
      ? 'border-(--primary) bg-(--background-light)'
      : 'border-(--glace-light) bg-(--background-light)';
  });

  private readonly fileInput: Signal<ElementRef<HTMLInputElement> | undefined> =
    viewChild<ElementRef<HTMLInputElement>>('fileInput');

  public triggerFileInput(): void {
    if (!this.disabled() && !this.loading()) {
      this.fileInput()?.nativeElement.click();
    }
  }

  protected onFileInputChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    this._select(Array.from(input.files ?? []));
    input.value = '';
  }

  protected onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging.set(!this.disabled());
  }

  protected onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    const target = event.currentTarget as HTMLElement;
    if (!target.contains(event.relatedTarget as Node | null)) {
      this.isDragging.set(false);
    }
  }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging.set(false);

    if (!this.disabled() && !this.loading()) {
      this._select(Array.from(event.dataTransfer?.files ?? []));
    }
  }

  private _select(files: File[]): void {
    const [first]: File[] = files;
    if (!first) {
      return;
    }

    if (!this.multiple() && files.length > 1) {
      this.toast.error(this.labels.upload.singleFileOnly(first.name));
    }

    const valid: File[] = (this.multiple() ? files : [first]).filter((file: File): boolean =>
      this._isValid(file)
    );
    if (valid.length > 0) {
      this.filesSelected.emit(valid);
    }
  }

  private _isValid(file: File): boolean {
    const validation: FileValidation = validateFile(file, this.rules(), this.labels.upload);
    if (!validation.isValid) {
      this.toast.error(
        this.labels.upload.fileRejected(
          file.name,
          validation.error ?? this.labels.upload.unsupportedFallback
        )
      );
    }
    return validation.isValid;
  }
}
