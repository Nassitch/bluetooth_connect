import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { BluetoothService } from '../../../core/bluetooth/bluetooth.service';
import { createBluetoothServiceMock } from '../../../core/testing/bluetooth-service.mock';
import { DevicesPage } from './devices-page';

describe('DevicesPage', () => {
  let fixture: ComponentFixture<DevicesPage>;
  let bluetooth: ReturnType<typeof createBluetoothServiceMock>;

  beforeEach(async () => {
    bluetooth = createBluetoothServiceMock();
    await TestBed.configureTestingModule({
      imports: [DevicesPage],
      providers: [provideRouter([]), { provide: BluetoothService, useValue: bluetooth }],
    }).compileComponents();
  });

  it('should scan on load and render the devices', async () => {
    fixture = TestBed.createComponent(DevicesPage);
    await fixture.whenStable();
    expect(bluetooth.scan).toHaveBeenCalledTimes(1);
    expect((fixture.nativeElement as HTMLElement).querySelectorAll('bc-device-card').length).toBe(1);
  });

  it('should rescan when the scan button is clicked', async () => {
    fixture = TestBed.createComponent(DevicesPage);
    await fixture.whenStable();
    (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('ui-button button')?.click();
    await fixture.whenStable();
    expect(bluetooth.scan).toHaveBeenCalledTimes(2);
  });

  it('should display scan errors', async () => {
    bluetooth.scan.mockRejectedValue(new Error('Adaptateur éteint'));
    fixture = TestBed.createComponent(DevicesPage);
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Adaptateur éteint');
  });
});
