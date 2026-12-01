import { TestBed } from '@angular/core/testing';

import { TAURI_UNAVAILABLE_MESSAGE } from '../tauri/tauri-command.constants';
import { BluetoothService } from './bluetooth.service';

describe('BluetoothService', () => {
  let service: BluetoothService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BluetoothService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should reject when Tauri is not available', async () => {
    await expect(service.knownDevices()).rejects.toThrow(TAURI_UNAVAILABLE_MESSAGE);
  });
});
