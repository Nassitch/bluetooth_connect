import {
  Injectable,
  ResourceRef,
  Signal,
  WritableSignal,
  computed,
  inject,
  isDevMode,
  resource,
  signal,
} from '@angular/core';
import {
  UpdateStatus,
  installUpdateResultSchema,
  updateProgressSchema,
  updateStatusSchema,
} from '@bluetooth-connect/shared';
import { ToastService } from '@crepuscule/ui';
import { getVersion } from '@tauri-apps/api/app';
import { Channel, isTauri } from '@tauri-apps/api/core';

import { UNKNOWN_VALUE } from '../../shared/constants/display.constants';
import { TauriCommandUtil } from '../tauri/tauri-command.util';
import {
  CHECKING_PHASE,
  DOWNLOAD_START_PHASE,
  INSTALL_PROGRESS_ARGUMENT,
  UPDATER_COMMANDS,
  VERSION_PREFIX,
} from './updater.constants';
import { UpdatePhase } from './updater.type';

@Injectable({ providedIn: 'root' })
export class UpdaterService {
  private readonly toast: ToastService = inject<ToastService>(ToastService);

  private readonly currentPhase: WritableSignal<UpdatePhase | null> = signal<UpdatePhase | null>(null);

  private readonly version: ResourceRef<string | undefined> = resource({
    loader: (): Promise<string> => this.currentVersion(),
  });

  public readonly phase: Signal<UpdatePhase | null> = this.currentPhase.asReadonly();

  public readonly versionLabel: Signal<string> = computed((): string =>
    this.version.hasValue() ? `${VERSION_PREFIX}${this.version.value()}` : UNKNOWN_VALUE,
  );

  public static initializeStartupCheck(): () => void {
    return (): void => {
      void inject<UpdaterService>(UpdaterService).checkOnStartup();
    };
  }

  public check(): Promise<UpdateStatus> {
    return TauriCommandUtil.invoke(UPDATER_COMMANDS.checkUpdate, updateStatusSchema);
  }

  public async install(): Promise<void> {
    TauriCommandUtil.ensureAvailable();
    const channel: Channel<unknown> = new Channel<unknown>((message: unknown): void => this.track(message));
    this.currentPhase.set(DOWNLOAD_START_PHASE);
    try {
      await TauriCommandUtil.invoke(UPDATER_COMMANDS.installUpdate, installUpdateResultSchema, {
        [INSTALL_PROGRESS_ARGUMENT]: channel,
      });
    } finally {
      this.currentPhase.set(null);
    }
  }

  public async checkOnStartup(): Promise<void> {
    if (!isTauri() || isDevMode()) {
      return;
    }
    this.currentPhase.set(CHECKING_PHASE);
    const status: UpdateStatus | null = await this.check().catch((): null => null);
    if (status?.availableVersion) {
      await this.install().catch((error: unknown): void => this.toast.error(TauriCommandUtil.describe(error)));
    }
    this.currentPhase.set(null);
  }

  private track(message: unknown): void {
    const progress = updateProgressSchema.safeParse(message);
    if (progress.success) {
      this.currentPhase.set(progress.data);
    }
  }

  private async currentVersion(): Promise<string> {
    TauriCommandUtil.ensureAvailable();
    return getVersion();
  }
}
