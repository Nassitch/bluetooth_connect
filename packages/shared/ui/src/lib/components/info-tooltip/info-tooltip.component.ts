import { Component, input, InputSignal } from '@angular/core';
import { IconComponent } from '../icon/icon.component';
import { TooltipDirective } from '../../directives/tooltip.directive';
import { Position } from '../../models/position.type';
import { SizeType } from '../../models/size.type';

@Component({
  imports: [IconComponent, TooltipDirective],
  selector: 'ui-info-tooltip',
  styleUrl: './info-tooltip.component.css',
  templateUrl: './info-tooltip.component.html',
  host: { class: 'inline-flex' },
})
export class InfoTooltipComponent {
  public text: InputSignal<string> = input.required<string>();
  public position: InputSignal<Position> = input<Position>('top');
  public size: InputSignal<SizeType> = input<SizeType>('m');
}
