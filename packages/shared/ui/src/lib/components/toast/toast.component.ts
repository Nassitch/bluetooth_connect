import { Component, computed, inject, Signal } from '@angular/core';
import { ToastService } from '../../services/toast.service';
import { IconComponent } from '../icon/icon.component';
import { TOAST_ICON_MAP } from '../../constants/toast.constant';
import { ToastRegion, ToastType } from '../../models/toast.interface';
import { UiLabels } from '../../config/ui-labels.interface';
import { UI_LABELS } from '../../config/ui-labels.token';

@Component({
  selector: 'ui-toast',
  imports: [IconComponent],
  templateUrl: './toast.component.html',
  styleUrls: ['./toast.component.css'],
})
export class ToastComponent {
  protected readonly toastService: ToastService = inject<ToastService>(ToastService);
  protected readonly labels: UiLabels = inject<UiLabels>(UI_LABELS);

  protected readonly toastIcons: typeof TOAST_ICON_MAP = TOAST_ICON_MAP;

  protected readonly regions: Signal<ToastRegion[]> = computed((): ToastRegion[] => {
    const toasts: ToastType[] = this.toastService.toasts();
    return [
      {
        role: 'status',
        live: 'polite',
        toasts: toasts.filter((toast: ToastType): boolean => !this.toastService.isAlert(toast)),
      },
      {
        role: 'alert',
        live: 'assertive',
        toasts: toasts.filter((toast: ToastType): boolean => this.toastService.isAlert(toast)),
      },
    ];
  });

  protected onMouseLeave(event: MouseEvent, id: number): void {
    const toast: EventTarget | null = event.currentTarget;
    if (toast instanceof HTMLElement && toast.contains(toast.ownerDocument.activeElement)) {
      return;
    }
    this.toastService.resume(id);
  }

  protected onFocusOut(event: FocusEvent, id: number): void {
    const toast: EventTarget | null = event.currentTarget;
    const next: EventTarget | null = event.relatedTarget;
    if (
      toast instanceof HTMLElement &&
      ((next instanceof Node && toast.contains(next)) || toast.matches(':hover'))
    ) {
      return;
    }
    this.toastService.resume(id);
  }
}
