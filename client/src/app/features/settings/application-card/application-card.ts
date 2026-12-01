import { Component, WritableSignal, inject, signal } from '@angular/core';
import { UpdateStatus } from '@bluetooth-connect/shared';
import { BentoCardComponent, ButtonComponent, ToastService } from '@crepuscule/ui';

import { TauriCommandUtil } from '../../../core/tauri/tauri-command.util';
import { UpdaterService } from '../../../core/updater/updater.service';
import { APPLICATION_CARD_LABELS, UP_TO_DATE_MESSAGE } from './application-card.constants';

@Component({
  selector: 'bc-application-card',
  imports: [BentoCardComponent, ButtonComponent],
  templateUrl: './application-card.html',
  styleUrl: './application-card.css',
})
export class ApplicationCard {
  protected readonly updater: UpdaterService = inject<UpdaterService>(UpdaterService);
  private readonly toast: ToastService = inject<ToastService>(ToastService);

  protected readonly labels: typeof APPLICATION_CARD_LABELS = APPLICATION_CARD_LABELS;
  protected readonly checking: WritableSignal<boolean> = signal<boolean>(false);

  protected async checkForUpdate(): Promise<void> {
    this.checking.set(true);
    try {
      const status: UpdateStatus = await this.updater.check();
      if (status.availableVersion === null) {
        this.toast.success(UP_TO_DATE_MESSAGE);
        return;
      }
      await this.updater.install();
    } catch (error: unknown) {
      this.toast.error(TauriCommandUtil.describe(error));
    } finally {
      this.checking.set(false);
    }
  }
}
