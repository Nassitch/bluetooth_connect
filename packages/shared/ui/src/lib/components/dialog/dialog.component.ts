import {
  Component,
  computed,
  ElementRef,
  inject,
  input,
  InputSignal,
  OnDestroy,
  output,
  OutputEmitterRef,
  Signal,
  signal,
  WritableSignal,
} from '@angular/core';
import { UiLabels } from '../../config/ui-labels.interface';
import { UI_LABELS } from '../../config/ui-labels.token';
import { OverlayService } from '../../services/overlay.service';
import { uniqueId } from '../../utils/unique-id.util';
import { IconComponent } from '../icon/icon.component';
import { DialogSize } from '../../models/dialog-size.type';
import {
  DIALOG_BODY_CLASSES,
  DIALOG_BODY_MOBILE_CLASSES,
  DIALOG_CONTAINER_BORDERED_CLASSES,
  DIALOG_CONTAINER_CLASSES,
  DIALOG_CONTAINER_MOBILE_CLASSES,
  DIALOG_CONTAINER_PADDED_CLASSES,
  DIALOG_CONTENT_BORDERED_CLASSES,
  DIALOG_CONTENT_CLASSES,
  DIALOG_CONTENT_MOBILE_CLASSES,
  DIALOG_FOOTER_BORDERED_CLASSES,
  DIALOG_FOOTER_CLASSES,
  DIALOG_FULL_HEIGHT_CLASSES,
  DIALOG_HEADER_BORDERED_CLASSES,
  DIALOG_HEADER_CLASSES,
  DIALOG_HEIGHT_CLASSES,
  DIALOG_HEIGHT_MOBILE_CLASSES,
  DIALOG_OVERLAY_CLASSES,
  DIALOG_OVERLAY_MOBILE_CLASSES,
  DIALOG_SIZE_CLASSES,
} from '../../constants/dialog.constant';

@Component({
  selector: 'ui-dialog',
  imports: [IconComponent],
  templateUrl: './dialog.component.html',
  styleUrl: './dialog.component.css',
})
export class DialogComponent implements OnDestroy {
  public title: InputSignal<string> = input<string>('');
  public size: InputSignal<DialogSize> = input<DialogSize>('m');
  public showCloseButton: InputSignal<boolean> = input<boolean>(true);
  public closeOnBackdrop: InputSignal<boolean> = input<boolean>(true);
  public showActions: InputSignal<boolean> = input<boolean>(false);
  public fullHeight: InputSignal<boolean> = input<boolean>(false);
  public bordered: InputSignal<boolean> = input<boolean>(false);
  public fullscreenOnMobile: InputSignal<boolean> = input<boolean>(false);

  public closed: OutputEmitterRef<void> = output<void>();

  public isVisible: WritableSignal<boolean> = signal<boolean>(false);

  protected readonly labels: UiLabels = inject<UiLabels>(UI_LABELS);
  protected readonly titleId: string = uniqueId('ui-dialog-title');

  private readonly overlay: OverlayService = inject<OverlayService>(OverlayService);
  private readonly host: ElementRef<HTMLElement> = inject<ElementRef<HTMLElement>>(ElementRef);

  public show(): void {
    this.overlay.open(this.host.nativeElement);
    this.isVisible.set(true);
  }

  public hide(): void {
    this.isVisible.set(false);
    this.overlay.close(this.host.nativeElement);
  }

  public ngOnDestroy(): void {
    this.isVisible.set(false);
    this.overlay.dispose(this.host.nativeElement);
  }

  protected handleClose(): void {
    this.closed.emit();
    this.hide();
  }

  protected onBackdropClick(event: Event): void {
    if (event.target === event.currentTarget && this.closeOnBackdrop()) {
      this.handleClose();
    }
  }

  protected onEscapeKey(event: KeyboardEvent): void {
    if (
      event.key === 'Escape' &&
      this.isVisible() &&
      this.overlay.isTopmost(this.host.nativeElement)
    ) {
      this.handleClose();
    }
  }

  protected readonly overlayClasses: Signal<string> = computed((): string =>
    this.withMobile(DIALOG_OVERLAY_CLASSES, DIALOG_OVERLAY_MOBILE_CLASSES)
  );

  protected readonly containerClasses: Signal<string> = computed((): string =>
    [
      DIALOG_SIZE_CLASSES[this.size()],
      this.withMobile(
        this.fullHeight() ? DIALOG_FULL_HEIGHT_CLASSES : DIALOG_HEIGHT_CLASSES,
        DIALOG_HEIGHT_MOBILE_CLASSES
      ),
      this.withMobile(
        `${DIALOG_CONTAINER_CLASSES} ${this.bordered() ? DIALOG_CONTAINER_BORDERED_CLASSES : DIALOG_CONTAINER_PADDED_CLASSES}`,
        DIALOG_CONTAINER_MOBILE_CLASSES
      ),
    ].join(' ')
  );

  protected readonly headerClasses: Signal<string> = computed((): string =>
    this.bordered() ? DIALOG_HEADER_BORDERED_CLASSES : DIALOG_HEADER_CLASSES
  );

  protected readonly bodyClasses: Signal<string> = computed((): string =>
    this.withMobile(DIALOG_BODY_CLASSES, DIALOG_BODY_MOBILE_CLASSES)
  );

  protected readonly contentClasses: Signal<string> = computed((): string =>
    this.withMobile(
      this.bordered() ? DIALOG_CONTENT_BORDERED_CLASSES : DIALOG_CONTENT_CLASSES,
      DIALOG_CONTENT_MOBILE_CLASSES
    )
  );

  protected readonly footerClasses: Signal<string> = computed((): string =>
    this.bordered() ? DIALOG_FOOTER_BORDERED_CLASSES : DIALOG_FOOTER_CLASSES
  );

  private withMobile(base: string, mobile: string): string {
    return this.fullscreenOnMobile() ? `${base} ${mobile}` : base;
  }
}
