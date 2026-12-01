import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DevicePreference } from '@bluetooth-connect/shared';
import { ToastService } from '@crepuscule/ui';

import { BluetoothService } from '../../../core/bluetooth/bluetooth.service';
import {
  DEVICE_FIXTURE,
  PREFERENCE_FIXTURE,
  createBluetoothServiceMock,
} from '../../../core/testing/bluetooth-service.mock';
import { DevicePreferencesCard } from './device-preferences-card';

describe('DevicePreferencesCard', () => {
  let fixture: ComponentFixture<DevicePreferencesCard>;
  let bluetooth: ReturnType<typeof createBluetoothServiceMock>;

  beforeEach(async () => {
    bluetooth = createBluetoothServiceMock();
    await TestBed.configureTestingModule({
      imports: [DevicePreferencesCard],
      providers: [{ provide: BluetoothService, useValue: bluetooth }],
    }).compileComponents();
    fixture = TestBed.createComponent(DevicePreferencesCard);
    fixture.componentRef.setInput('address', DEVICE_FIXTURE.address);
    fixture.componentRef.setInput('alias', 'Enceinte salon');
    await fixture.whenStable();
  });

  it('should render the alias field and the favourite switch', () => {
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('ui-input')).not.toBeNull();
    expect(element.querySelector('ui-switch')).not.toBeNull();
    expect(element.textContent).toContain('Nom personnalisé');
  });

  it('should save the preference and emit it', async () => {
    const toast = TestBed.inject(ToastService);
    const success = vi.spyOn(toast, 'success');
    const emitted: DevicePreference[] = [];
    fixture.componentInstance.saved.subscribe((preference: DevicePreference) => emitted.push(preference));
    (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('ui-button button')?.click();
    await fixture.whenStable();
    expect(bluetooth.updatePreference).toHaveBeenCalledWith({
      address: DEVICE_FIXTURE.address,
      alias: 'Enceinte salon',
      favorite: false,
    });
    expect(emitted).toEqual([PREFERENCE_FIXTURE]);
    expect(success).toHaveBeenCalled();
  });
});
