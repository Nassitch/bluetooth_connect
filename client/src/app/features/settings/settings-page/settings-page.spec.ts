import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ToastService } from '@crepuscule/ui';

import { BluetoothService } from '../../../core/bluetooth/bluetooth.service';
import { createBluetoothServiceMock } from '../../../core/testing/bluetooth-service.mock';
import { createUpdaterServiceMock } from '../../../core/testing/updater-service.mock';
import { UpdaterService } from '../../../core/updater/updater.service';
import { SettingsPage } from './settings-page';

describe('SettingsPage', () => {
  let fixture: ComponentFixture<SettingsPage>;
  let bluetooth: ReturnType<typeof createBluetoothServiceMock>;

  beforeEach(async () => {
    bluetooth = createBluetoothServiceMock();
    await TestBed.configureTestingModule({
      imports: [SettingsPage],
      providers: [
        { provide: BluetoothService, useValue: bluetooth },
        { provide: UpdaterService, useValue: createUpdaterServiceMock() },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(SettingsPage);
    await fixture.whenStable();
  });

  it('should render every setting', () => {
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('ui-input-number')).not.toBeNull();
    expect(element.querySelector('ui-switch')).not.toBeNull();
    expect(element.textContent).toContain('Durée du scan');
  });

  it('should group the settings by section', () => {
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelectorAll('ui-bento-card').length).toBe(4);
    expect(element.querySelectorAll('ui-input-number').length).toBe(3);
    expect(element.querySelectorAll('ui-switch').length).toBe(2);
  });

  it('should save a setting and notify the user', async () => {
    const toast = TestBed.inject(ToastService);
    const success = vi.spyOn(toast, 'success');
    (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('[role="switch"]')?.click();
    await fixture.whenStable();
    expect(bluetooth.updateSetting).toHaveBeenCalledWith({ key: 'scan.include_nearby', value: 'true' });
    expect(success).toHaveBeenCalled();
  });

  it('should render the application card', () => {
    expect((fixture.nativeElement as HTMLElement).querySelector('bc-application-card')).not.toBeNull();
  });
});
