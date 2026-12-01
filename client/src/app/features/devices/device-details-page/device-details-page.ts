import { Component, InputSignal, ResourceRef, Signal, computed, inject, input, resource } from '@angular/core';
import { DeviceDetails, DevicePreference, InspectRequest } from '@bluetooth-connect/shared';
import {
  BentoCardComponent,
  ButtonComponent,
  ButtonLink,
  EmptyStateComponent,
  InfoFieldComponent,
  SpinnerComponent,
  TableCellDirective,
  TableComponent,
  TableHeaderCellDirective,
} from '@crepuscule/ui';

import { ROOT_SEGMENT, ROUTE_PATHS } from '../../../app.constants';
import { BluetoothService } from '../../../core/bluetooth/bluetooth.service';
import { MONOSPACE_VALUE_CLASS } from '../../../shared/constants/display.constants';
import { PageHeader } from '../../../shared/ui/page-header/page-header';
import { HexUtil } from '../../../shared/utils/hex.util';
import { DeviceFact } from '../device-card/device-card.type';
import { DevicePreferencesCard } from '../device-preferences-card/device-preferences-card';
import { GattServiceCard } from '../gatt-service-card/gatt-service-card';
import { SdpRecordCard } from '../sdp-record-card/sdp-record-card';
import {
  BACK_LABEL,
  ERROR_TITLE,
  GATT_SECTION_TITLE,
  IDENTITY_TITLE,
  LOADING_MESSAGE,
  NO_GATT_MESSAGE,
  NO_SDP_MESSAGE,
  PAGE_SUBTITLE,
  PROPERTIES_TITLE,
  REINSPECT_LABEL,
  RETRY_LABEL,
  SDP_SECTION_TITLE,
  UNIDENTIFIED_SERVICES_LABEL,
  WARNINGS_TITLE,
} from './device-details-page.constants';

@Component({
  selector: 'bc-device-details-page',
  imports: [
    BentoCardComponent,
    ButtonComponent,
    DevicePreferencesCard,
    EmptyStateComponent,
    GattServiceCard,
    InfoFieldComponent,
    PageHeader,
    SdpRecordCard,
    SpinnerComponent,
    TableCellDirective,
    TableComponent,
    TableHeaderCellDirective,
  ],
  templateUrl: './device-details-page.html',
  styleUrl: './device-details-page.css',
})
export class DeviceDetailsPage {
  private readonly bluetooth: BluetoothService = inject<BluetoothService>(BluetoothService);

  public readonly address: InputSignal<string> = input.required<string>();

  protected readonly labels = {
    subtitle: PAGE_SUBTITLE,
    back: BACK_LABEL,
    reinspect: REINSPECT_LABEL,
    identity: IDENTITY_TITLE,
    warnings: WARNINGS_TITLE,
    properties: PROPERTIES_TITLE,
    sdp: SDP_SECTION_TITLE,
    gatt: GATT_SECTION_TITLE,
    noSdp: NO_SDP_MESSAGE,
    noGatt: NO_GATT_MESSAGE,
    loading: LOADING_MESSAGE,
    error: ERROR_TITLE,
    retry: RETRY_LABEL,
  } as const;
  protected readonly monospaceClass: string = MONOSPACE_VALUE_CLASS;
  protected readonly devicesLink: ButtonLink = [ROOT_SEGMENT, ROUTE_PATHS.devices];

  protected readonly details: ResourceRef<DeviceDetails | undefined> = resource({
    params: (): InspectRequest => ({ address: this.address() }),
    loader: ({ params }): Promise<DeviceDetails> => this.bluetooth.inspect(params),
  });

  protected readonly title: Signal<string> = computed((): string => {
    const details: DeviceDetails | undefined = this.details.hasValue() ? this.details.value() : undefined;
    return details?.alias ?? details?.name ?? this.address();
  });

  protected readonly facts: Signal<DeviceFact[]> = computed((): DeviceFact[] => {
    if (!this.details.hasValue()) {
      return [];
    }
    const details: DeviceDetails = this.details.value();
    const identity = details.identity;
    const unidentified: number =
      details.sdpRecords.filter((record): boolean => record.name === null).length +
      details.gattServices.filter((service): boolean => service.name === null).length;
    const candidates: [string, string | null][] = [
      ['Adresse', details.address],
      ['Nom système', details.name],
      ['Fabricant', identity ? (identity.vendorName ?? HexUtil.format(identity.vendorId)) : null],
      ['Produit', identity ? (identity.productName ?? HexUtil.format(identity.productId)) : null],
      ['Version produit', details.productVersion],
      ['Services RFCOMM', String(details.sdpRecords.length)],
      ['Services GATT', String(details.gattServices.length)],
      [UNIDENTIFIED_SERVICES_LABEL, String(unidentified)],
    ];
    return candidates
      .filter((candidate): candidate is [string, string] => candidate[1] !== null)
      .map(([label, value]: [string, string]): DeviceFact => ({ label, value }));
  });

  protected inspect(): void {
    this.details.reload();
  }

  protected applyPreference(preference: DevicePreference): void {
    this.details.update(
      (details: DeviceDetails | undefined): DeviceDetails | undefined =>
        details && { ...details, alias: preference.alias, favorite: preference.favorite },
    );
  }
}
