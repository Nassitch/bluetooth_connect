import { signal } from '@angular/core';
import { UpdateStatus } from '@bluetooth-connect/shared';
import { vi } from 'vitest';

import { UpdaterService } from '../updater/updater.service';
import { UpdatePhase } from '../updater/updater.type';

export const VERSION_LABEL_FIXTURE = 'v0.1.0';

export const UP_TO_DATE_FIXTURE: UpdateStatus = { availableVersion: null };

export const UPDATE_AVAILABLE_FIXTURE: UpdateStatus = { availableVersion: '0.2.0' };

export function createUpdaterServiceMock() {
  return {
    phase: signal<UpdatePhase | null>(null),
    versionLabel: signal<string>(VERSION_LABEL_FIXTURE),
    check: vi.fn<UpdaterService['check']>().mockResolvedValue(UP_TO_DATE_FIXTURE),
    install: vi.fn<UpdaterService['install']>().mockResolvedValue(undefined),
    checkOnStartup: vi.fn<UpdaterService['checkOnStartup']>().mockResolvedValue(undefined),
  };
}
