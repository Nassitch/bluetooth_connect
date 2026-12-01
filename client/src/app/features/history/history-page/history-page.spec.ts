import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { BluetoothService } from '../../../core/bluetooth/bluetooth.service';
import {
  KNOWN_DEVICE_FIXTURE,
  createBluetoothServiceMock,
} from '../../../core/testing/bluetooth-service.mock';
import { HISTORY_LIMIT } from './history-page.constants';
import { HistoryPage } from './history-page';

describe('HistoryPage', () => {
  let fixture: ComponentFixture<HistoryPage>;
  let bluetooth: ReturnType<typeof createBluetoothServiceMock>;

  beforeEach(async () => {
    bluetooth = createBluetoothServiceMock();
    await TestBed.configureTestingModule({
      imports: [HistoryPage],
      providers: [provideRouter([]), { provide: BluetoothService, useValue: bluetooth }],
    }).compileComponents();
  });

  it('should select the first known device and load its observations', async () => {
    fixture = TestBed.createComponent(HistoryPage);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelectorAll('[role="tab"]').length).toBe(1);
    expect(bluetooth.history).toHaveBeenCalledWith({
      address: KNOWN_DEVICE_FIXTURE.address,
      limit: HISTORY_LIMIT,
    });
    expect(element.querySelectorAll('tr[table-body]').length).toBe(1);
  });

  it('should show an empty state when no device is known', async () => {
    bluetooth.knownDevices.mockResolvedValue([]);
    fixture = TestBed.createComponent(HistoryPage);
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Aucun appareil mémorisé');
    expect(bluetooth.history).not.toHaveBeenCalled();
  });
});
