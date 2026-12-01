import {
  Component,
  DestroyRef,
  ElementRef,
  input,
  InputSignal,
  output,
  OutputEmitterRef,
  signal,
  WritableSignal,
  inject,
} from '@angular/core';
import { OverlayService } from '../../services/overlay.service';
import { uniqueId } from '../../utils/unique-id.util';
import { ButtonComponent } from '../button/button.component';
import { UiLabels } from '../../config/ui-labels.interface';
import { UI_LABELS } from '../../config/ui-labels.token';

@Component({
  selector: 'ui-confirm-dialog',
  imports: [ButtonComponent],
  templateUrl: './confirm-dialog.component.html',
  styleUrl: './confirm-dialog.component.css',
})
export class ConfirmDialogComponent {
  protected readonly labels: UiLabels = inject<UiLabels>(UI_LABELS);

  public isVisible: WritableSignal<boolean> = signal<boolean>(false);

  public title: InputSignal<string> = input.required<string>();
  public message: InputSignal<string> = input.required<string>();
  public delete: InputSignal<boolean> = input<boolean>(false);
  public confirmDisabled: InputSignal<boolean> = input<boolean>(false);

  public confirm: OutputEmitterRef<void> = output<void>();

  protected readonly titleId: string = uniqueId('ui-confirm-dialog-title');
  protected readonly messageId: string = uniqueId('ui-confirm-dialog-message');

  private readonly overlay: OverlayService = inject<OverlayService>(OverlayService);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  constructor() {
    inject<DestroyRef>(DestroyRef).onDestroy((): void => this.overlay.dispose(this.host));
  }

  public show(): void {
    this.overlay.open(this.host);
    this.isVisible.set(true);
  }

  public hide(): void {
    this.isVisible.set(false);
    this.overlay.close(this.host);
  }

  protected onEscapeKey(): void {
    if (this.overlay.isTopmost(this.host)) {
      this.handleNo();
    }
  }

  protected handleConfirm(): void {
    if (this.confirmDisabled()) {
      return;
    }

    this.confirm.emit();
    this.hide();
  }

  protected handleNo(): void {
    this.hide();
  }

  protected onBackdropClick(event: Event): void {
    if (event.target === event.currentTarget) {
      this.handleNo();
    }
  }
}
