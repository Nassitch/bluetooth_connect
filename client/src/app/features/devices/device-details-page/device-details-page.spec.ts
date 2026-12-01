import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { BluetoothService } from '../../../core/bluetooth/bluetooth.service';
import {
  DEVICE_FIXTURE,
  createBluetoothServiceMock,
} from '../../../core/testing/bluetooth-service.mock';
import { DeviceDetailsPage } from './device-details-page';

describe('DeviceDetailsPage', () => {
  let fixture: ComponentFixture<DeviceDetailsPage>;
  let bluetooth: ReturnType<typeof createBluetoothServiceMock>;

  beforeEach(async () => {
    bluetooth = createBluetoothServiceMock();
    await TestBed.configureTestingModule({
      imports: [DeviceDetailsPage],
      providers: [provideRouter([]), { provide: BluetoothService, useValue: bluetooth }],
    }).compileComponents();
    fixture = TestBed.createComponent(DeviceDetailsPage);
    fixture.componentRef.setInput('address', DEVICE_FIXTURE.address);
  });

  it('should inspect the device and render every section', async () => {
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    expect(bluetooth.inspect).toHaveBeenCalledWith({ address: DEVICE_FIXTURE.address });
    expect(element.querySelectorAll('bc-sdp-record-card').length).toBe(2);
    expect(element.querySelectorAll('bc-gatt-service-card').length).toBe(1);
    expect(element.querySelector('bc-device-preferences-card')).not.toBeNull();
    expect(element.textContent).toContain('1.2.0');
    expect(element.textContent).toContain('Bluetooth Low Energy indisponible');
    expect(element.textContent).toContain('System.Devices.Aep.IsConnected');
  });

  it('should display inspection errors', async () => {
    bluetooth.inspect.mockRejectedValue(new Error('Appareil injoignable'));
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Appareil injoignable');
  });
});
