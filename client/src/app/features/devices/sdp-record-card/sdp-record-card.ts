import { Component, InputSignal, Signal, computed, input } from '@angular/core';
import { SdpProfile, SdpRecord } from '@bluetooth-connect/shared';
import {
  BadgeComponent,
  BentoCardComponent,
  InfoFieldComponent,
  TableCellDirective,
  TableComponent,
  TableHeaderCellDirective,
} from '@crepuscule/ui';

import {
  MONOSPACE_VALUE_CLASS,
  UNIDENTIFIED_LABEL,
  UNKNOWN_VALUE,
} from '../../../shared/constants/display.constants';
import { HexUtil } from '../../../shared/utils/hex.util';
import { DeviceFact } from '../device-card/device-card.type';
import {
  NO_ATTRIBUTES_MESSAGE,
  PROFILES_LABEL,
  PROFILE_SEPARATOR,
  RFCOMM_CHANNEL_LABEL,
  SERVICE_TYPE_LABEL,
  UUID_LABEL,
} from './sdp-record-card.constants';

@Component({
  selector: 'bc-sdp-record-card',
  imports: [
    BadgeComponent,
    BentoCardComponent,
    InfoFieldComponent,
    TableCellDirective,
    TableComponent,
    TableHeaderCellDirective,
  ],
  templateUrl: './sdp-record-card.html',
  styleUrl: './sdp-record-card.css',
  host: { class: 'block' },
})
export class SdpRecordCard {
  public readonly record: InputSignal<SdpRecord> = input.required<SdpRecord>();

  protected readonly unknownValue: string = UNKNOWN_VALUE;
  protected readonly unidentifiedLabel: string = UNIDENTIFIED_LABEL;
  protected readonly monospaceClass: string = MONOSPACE_VALUE_CLASS;
  protected readonly noAttributesMessage: string = NO_ATTRIBUTES_MESSAGE;
  protected readonly formatHex: (value: number) => string = HexUtil.format;

  protected readonly title: Signal<string> = computed((): string => {
    const record: SdpRecord = this.record();
    return record.serviceName ?? record.name ?? record.uuid;
  });

  protected readonly facts: Signal<DeviceFact[]> = computed((): DeviceFact[] => {
    const record: SdpRecord = this.record();
    const candidates: [string, string | null][] = [
      [UUID_LABEL, record.uuid],
      [SERVICE_TYPE_LABEL, record.name ?? UNIDENTIFIED_LABEL],
      [RFCOMM_CHANNEL_LABEL, record.rfcommChannel === null ? null : String(record.rfcommChannel)],
      [
        PROFILES_LABEL,
        record.profiles.length
          ? record.profiles
              .map((profile: SdpProfile): string => `${profile.name ?? profile.uuid} ${profile.version}`)
              .join(PROFILE_SEPARATOR)
          : null,
      ],
    ];
    return candidates
      .filter((candidate): candidate is [string, string] => candidate[1] !== null)
      .map(([label, value]: [string, string]): DeviceFact => ({ label, value }));
  });
}
