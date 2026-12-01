import { NgTemplateOutlet } from '@angular/common';
import { Component, input, InputSignal } from '@angular/core';
import { RADIO_BUTTON_CLASSES, RADIO_INDICATOR_CLASSES } from '../../constants/radio.constant';

@Component({
  selector: 'ui-radio',
  imports: [NgTemplateOutlet],
  templateUrl: './radio.component.html',
  styleUrl: './radio.component.css',
})
export class RadioComponent {
  public readonly checked: InputSignal<boolean> = input<boolean>(false);
  public readonly disabled: InputSignal<boolean> = input<boolean>(false);
  public readonly decorative: InputSignal<boolean> = input<boolean>(false);

  protected readonly indicatorClasses: string = RADIO_INDICATOR_CLASSES;
  protected readonly buttonClasses: string = RADIO_BUTTON_CLASSES;
}
