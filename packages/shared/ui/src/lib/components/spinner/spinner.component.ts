import { Component, input, InputSignal, Signal, inject } from '@angular/core';
import { SizeType } from '../../models/size.type';
import { SpinnerColorType } from '../../models/color.type';
import { mapSignal } from '../../utils/map-signal.util';
import { SPINNER_COLOR_MAP, SPINNER_SIZE_MAP } from '../../constants/style-maps.constant';
import { UiLabels } from '../../config/ui-labels.interface';
import { UI_LABELS } from '../../config/ui-labels.token';

@Component({
  selector: 'ui-spinner',
  imports: [],
  templateUrl: './spinner.component.html',
  styleUrl: './spinner.component.css',
})
export class SpinnerComponent {
  protected readonly labels: UiLabels = inject<UiLabels>(UI_LABELS);

  public size: InputSignal<SizeType> = input<SizeType>('xl');
  public color: InputSignal<SpinnerColorType> = input<SpinnerColorType>('primary');
  public loadUserInfo: InputSignal<boolean> = input<boolean>(false);
  public loadText: InputSignal<boolean> = input<boolean>(this.loadUserInfo() ?? false);

  private readonly sizeMap: Map<SizeType, string> = SPINNER_SIZE_MAP;
  private readonly colorMap: Map<SpinnerColorType, string> = SPINNER_COLOR_MAP;

  protected currentSize: Signal<string> = mapSignal(this.size, this.sizeMap);
  protected currentColor: Signal<string> = mapSignal(this.color, this.colorMap);
}
