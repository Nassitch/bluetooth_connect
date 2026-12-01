import {
  Component,
  computed,
  inject,
  input,
  InputSignal,
  output,
  OutputEmitterRef,
  Signal,
} from '@angular/core';
import { UiLabels } from '../../config/ui-labels.interface';
import { UI_LABELS } from '../../config/ui-labels.token';
import { RadioComponent } from '../radio/radio.component';
import { SizeType } from '../../models/size.type';
import { IconComponent } from '../icon/icon.component';
import { PopoverComponent } from '../popover/popover.component';
import { IconType } from '../../models/icon-type.interface';
import { ChoiceCardType } from '../../models/choice-card-type.type';
import { ChoiceControlDirective } from '../../directives/choice-control.directive';
import {
  CHOICE_CARD_CONTROL_CLASSES,
  CHOICE_CARD_FOCUS_CLASSES,
} from '../../constants/choice-card.constant';

@Component({
  selector: 'ui-choice-card',
  imports: [RadioComponent, IconComponent, PopoverComponent, ChoiceControlDirective],
  templateUrl: './choice-card.component.html',
  styleUrl: './choice-card.component.css',
})
export class ChoiceCardComponent {
  protected readonly labels: UiLabels = inject<UiLabels>(UI_LABELS);

  public readonly label: InputSignal<string> = input.required<string>();
  public readonly description: InputSignal<string> = input<string>('');
  public readonly checked: InputSignal<boolean> = input<boolean>(false);
  public readonly disabled: InputSignal<boolean> = input<boolean>(false);
  public readonly value: InputSignal<string> = input.required<string>();
  public readonly size: InputSignal<SizeType> = input<SizeType>('m');
  public readonly type: InputSignal<ChoiceCardType> = input<ChoiceCardType>('radio');
  public readonly infoText: InputSignal<string | undefined> = input<string | undefined>(undefined);
  public icon: InputSignal<IconType | undefined> = input<IconType | undefined>(undefined);
  public readonly image: InputSignal<string | undefined> = input<string | undefined>(undefined);

  public readonly selected: OutputEmitterRef<string> = output<string>();

  protected readonly controlClasses: string = CHOICE_CARD_CONTROL_CLASSES;

  protected readonly cardClasses: Signal<string> = computed((): string => {
    const sizeMap: Record<SizeType, string> = {
      xxs: 'h-14 w-full sm:w-24',
      xs: 'h-16 w-full sm:w-32',
      s: 'h-20 w-full sm:w-48',
      m: 'h-24 w-full sm:w-60',
      l: 'h-28 w-full sm:w-72',
      xl: 'h-32 w-full sm:w-80',
      xxl: 'h-14 w-full',
    };
    return `choice-card-group ${CHOICE_CARD_FOCUS_CLASSES} ${sizeMap[this.size()]}`;
  });

  protected onSelect(): void {
    if (this.disabled()) return;
    this.selected.emit(this.value());
  }

  protected iconConfig: Signal<(IconType & { size: SizeType; custom: boolean }) | null> = computed(
    () => {
      const icon: IconType | undefined = this.icon();
      return icon
        ? {
            ...icon,
            position: icon.position ?? 'left',
            color: icon.color,
            size: icon.size ?? 's',
            custom: icon.custom ?? false,
          }
        : null;
    }
  );

  protected isImageFile(filename: string): boolean {
    return /\.(webp|png|jpg|jpeg|gif|svg)$/i.test(filename);
  }
}
