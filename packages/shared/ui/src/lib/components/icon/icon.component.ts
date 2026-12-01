import { Component, computed, inject, input, InputSignal, Signal } from '@angular/core';
import { IconService } from '../../services/icon.service';
import { SizeType } from '../../models/size.type';
import { mapSignal } from '../../utils/map-signal.util';
import { ICON_SIZE_MAP } from '../../constants/style-maps.constant';
import { CustomIconDirective } from '../../directives/custom-icon.directive';

@Component({
  selector: 'ui-icon',
  imports: [CustomIconDirective],
  templateUrl: './icon.component.html',
  styleUrl: './icon.component.css',
  host: { 'aria-hidden': 'true' },
})
export class IconComponent {
  public iconName: InputSignal<string> = input.required<string>();
  public custom: InputSignal<boolean> = input<boolean>(false);
  public color: InputSignal<string> = input<string>('currentColor');
  public size: InputSignal<SizeType> = input<SizeType>('s');

  private readonly iconService: IconService = inject<IconService>(IconService);

  protected readonly currentSize: Signal<string> = mapSignal(this.size, ICON_SIZE_MAP);

  protected readonly spriteHref: Signal<string> = computed(
    (): string => `${this.iconService.spriteUrl}#${this.iconName()}`
  );
}
