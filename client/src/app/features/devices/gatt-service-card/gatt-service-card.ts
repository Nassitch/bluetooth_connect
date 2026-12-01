import { Component, InputSignal, Signal, computed, input } from '@angular/core';
import { CharacteristicProperty, GattCharacteristic, GattService } from '@bluetooth-connect/shared';
import {
  BadgeComponent,
  BentoCardComponent,
  TableCellDirective,
  TableComponent,
  TableHeaderCellDirective,
} from '@crepuscule/ui';

import {
  MONOSPACE_VALUE_CLASS,
  UNIDENTIFIED_LABEL,
  UNKNOWN_VALUE,
} from '../../../shared/constants/display.constants';
import {
  CHARACTERISTIC_PROPERTY_LABELS,
  NO_CHARACTERISTICS_MESSAGE,
  PROPERTY_SEPARATOR,
} from './gatt-service-card.constants';
import { CharacteristicRow } from './gatt-service-card.type';

@Component({
  selector: 'bc-gatt-service-card',
  imports: [BadgeComponent, BentoCardComponent, TableCellDirective, TableComponent, TableHeaderCellDirective],
  templateUrl: './gatt-service-card.html',
  styleUrl: './gatt-service-card.css',
  host: { class: 'block' },
})
export class GattServiceCard {
  public readonly service: InputSignal<GattService> = input.required<GattService>();

  protected readonly unidentifiedLabel: string = UNIDENTIFIED_LABEL;
  protected readonly monospaceClass: string = MONOSPACE_VALUE_CLASS;
  protected readonly noCharacteristicsMessage: string = NO_CHARACTERISTICS_MESSAGE;

  protected readonly title: Signal<string> = computed(
    (): string => this.service().name ?? this.service().uuid,
  );

  protected readonly rows: Signal<CharacteristicRow[]> = computed((): CharacteristicRow[] =>
    this.service().characteristics.map(
      (characteristic: GattCharacteristic): CharacteristicRow => ({
        uuid: characteristic.uuid,
        name: characteristic.name ?? characteristic.uuid,
        properties: characteristic.properties
          .map((property: CharacteristicProperty): string => CHARACTERISTIC_PROPERTY_LABELS[property])
          .join(PROPERTY_SEPARATOR),
        value: characteristic.decoded ?? UNKNOWN_VALUE,
        raw: characteristic.raw ?? UNKNOWN_VALUE,
      }),
    ),
  );
}
