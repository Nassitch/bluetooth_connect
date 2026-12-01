import { Component, ResourceRef, inject, resource } from '@angular/core';
import { Device } from '@bluetooth-connect/shared';
import { ButtonComponent, EmptyStateComponent, SpinnerComponent } from '@crepuscule/ui';

import { BluetoothService } from '../../../core/bluetooth/bluetooth.service';
import { PageHeader } from '../../../shared/ui/page-header/page-header';
import { AirPodsCard } from '../airpods-card/airpods-card';
import { DeviceCard } from '../device-card/device-card';
import { DEFAULT_SCAN_REQUEST } from './devices-page.constants';

@Component({
  selector: 'bc-devices-page',
  imports: [AirPodsCard, ButtonComponent, DeviceCard, EmptyStateComponent, PageHeader, SpinnerComponent],
  templateUrl: './devices-page.html',
  styleUrl: './devices-page.css',
})
export class DevicesPage {
  private readonly bluetooth: BluetoothService = inject<BluetoothService>(BluetoothService);

  protected readonly devices: ResourceRef<Device[] | undefined> = resource({
    loader: (): Promise<Device[]> => this.bluetooth.scan(DEFAULT_SCAN_REQUEST),
  });

  protected scan(): void {
    this.devices.reload();
  }
}
