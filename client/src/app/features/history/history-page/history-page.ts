import {
  Component,
  ResourceRef,
  Signal,
  WritableSignal,
  computed,
  inject,
  linkedSignal,
  resource,
} from '@angular/core';
import { Router } from '@angular/router';
import { HistoryRequest, KnownDevice, Observation } from '@bluetooth-connect/shared';
import {
  BentoCardComponent,
  EmptyStateComponent,
  FullDateTimePipe,
  KeyFigureComponent,
  SpinnerComponent,
  Tab,
  TableCellDirective,
  TableComponent,
  TableHeaderCellDirective,
  TabsComponent,
} from '@crepuscule/ui';

import { ROUTE_PATHS } from '../../../app.constants';
import { BluetoothService } from '../../../core/bluetooth/bluetooth.service';
import { PageHeader } from '../../../shared/ui/page-header/page-header';
import { UNKNOWN_VALUE } from '../../../shared/constants/display.constants';
import { PercentUtil } from '../../../shared/utils/percent.util';
import { HISTORY_LIMIT } from './history-page.constants';

@Component({
  selector: 'bc-history-page',
  imports: [
    BentoCardComponent,
    EmptyStateComponent,
    FullDateTimePipe,
    KeyFigureComponent,
    PageHeader,
    SpinnerComponent,
    TableCellDirective,
    TableComponent,
    TableHeaderCellDirective,
    TabsComponent,
  ],
  templateUrl: './history-page.html',
  styleUrl: './history-page.css',
})
export class HistoryPage {
  private readonly bluetooth: BluetoothService = inject<BluetoothService>(BluetoothService);
  private readonly router: Router = inject<Router>(Router);

  protected readonly unknownValue: string = UNKNOWN_VALUE;
  protected readonly formatPercent: (value: number | null) => string = PercentUtil.format;

  protected readonly knownDevices: ResourceRef<KnownDevice[] | undefined> = resource({
    loader: (): Promise<KnownDevice[]> => this.bluetooth.knownDevices(),
  });

  private readonly devices: Signal<KnownDevice[]> = computed((): KnownDevice[] =>
    this.knownDevices.hasValue() ? this.knownDevices.value() : [],
  );

  protected readonly tabs: Signal<Tab[]> = computed((): Tab[] =>
    this.devices().map((device: KnownDevice): Tab => ({ id: device.address, label: device.name ?? device.address })),
  );

  protected readonly selectedAddress: WritableSignal<string | null> = linkedSignal(
    (): string | null => this.devices()[0]?.address ?? null,
  );

  protected readonly selectedDevice: Signal<KnownDevice | null> = computed(
    (): KnownDevice | null =>
      this.devices().find((device: KnownDevice): boolean => device.address === this.selectedAddress()) ?? null,
  );

  protected readonly observations: ResourceRef<Observation[] | undefined> = resource({
    params: (): HistoryRequest | undefined => {
      const address: string | null = this.selectedAddress();
      return address ? { address, limit: HISTORY_LIMIT } : undefined;
    },
    loader: ({ params }): Promise<Observation[]> => this.bluetooth.history(params),
  });

  protected select(address: string): void {
    this.selectedAddress.set(address);
  }

  protected openDevices(): void {
    void this.router.navigate([ROUTE_PATHS.devices]);
  }
}
