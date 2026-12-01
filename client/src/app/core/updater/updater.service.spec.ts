import { TestBed } from '@angular/core/testing';

import { TAURI_UNAVAILABLE_MESSAGE } from '../tauri/tauri-command.constants';
import { UpdaterService } from './updater.service';

describe('UpdaterService', () => {
  let service: UpdaterService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UpdaterService);
  });

  it('should be created without any update in progress', () => {
    expect(service.phase()).toBeNull();
  });

  it('should reject the update check when Tauri is not available', async () => {
    await expect(service.check()).rejects.toThrow(TAURI_UNAVAILABLE_MESSAGE);
  });

  it('should clear the phase when the installation fails', async () => {
    await expect(service.install()).rejects.toThrow(TAURI_UNAVAILABLE_MESSAGE);
    expect(service.phase()).toBeNull();
  });

  it('should skip the startup check outside of Tauri', async () => {
    await service.checkOnStartup();
    expect(service.phase()).toBeNull();
  });
});
