import { Component, input, InputSignal, output, OutputEmitterRef, inject } from '@angular/core';

import { BentoCardComponent } from '../bento-card/bento-card.component';
import { ButtonComponent } from '../button/button.component';
import { IconComponent } from '../icon/icon.component';
import { RecapItem } from '../../models/recap-item.interface';
import { UiLabels } from '../../config/ui-labels.interface';
import { UI_LABELS } from '../../config/ui-labels.token';

@Component({
  imports: [BentoCardComponent, ButtonComponent, IconComponent],
  selector: 'ui-recap-card',
  templateUrl: './recap-card.component.html',
  styleUrl: './recap-card.component.css',
  host: { class: 'block' },
})
export class RecapCardComponent {
  protected readonly labels: UiLabels = inject<UiLabels>(UI_LABELS);

  public title: InputSignal<string> = input.required<string>();
  public icon: InputSignal<string> = input.required<string>();
  public items: InputSignal<RecapItem[]> = input.required<RecapItem[]>();
  public wide: InputSignal<boolean> = input<boolean>(false);
  public editable: InputSignal<boolean> = input<boolean>(false);

  public edit: OutputEmitterRef<void> = output<void>();
}
