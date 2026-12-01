import {
  Component,
  input,
  computed,
  InputSignal,
  output,
  OutputEmitterRef,
  Signal,
  inject,
} from '@angular/core';
import { IconComponent } from '../icon/icon.component';
import { SizeType } from '../../models/size.type';
import { BadgeVariantType } from '../../models/badge-variant.type';
import { mapSignal } from '../../utils/map-signal.util';
import { BADGE_COLOR_MAP, BADGE_SIZE_MAP } from '../../constants/badge-style.constant';
import { AutoColorPipe } from '../../pipes/auto-color.pipe';
import { UiLabels } from '../../config/ui-labels.interface';
import { UI_LABELS } from '../../config/ui-labels.token';

@Component({
  selector: 'ui-badge',
  imports: [IconComponent, AutoColorPipe],
  templateUrl: './badge.component.html',
  styleUrl: './badge.component.css',
})
export class BadgeComponent {
  private readonly labels: UiLabels = inject<UiLabels>(UI_LABELS);

  public text: InputSignal<string | number> = input.required<string | number>();
  public variant: InputSignal<BadgeVariantType> = input<BadgeVariantType>('primary');
  public size: InputSignal<SizeType> = input<SizeType>('s');
  public dot: InputSignal<boolean> = input<boolean>(false);
  public pulse: InputSignal<boolean> = input<boolean>(false);
  public removable: InputSignal<boolean> = input<boolean>(false);
  public removeLabel: InputSignal<string | undefined> = input<string | undefined>();

  public removed: OutputEmitterRef<void> = output<void>();

  private readonly sizeMap: Map<SizeType, string> = BADGE_SIZE_MAP;

  private readonly variantClasses: Signal<string> = mapSignal(this.variant, BADGE_COLOR_MAP);
  private readonly sizeClasses: Signal<string> = mapSignal(this.size, this.sizeMap);

  protected readonly isAuto: Signal<boolean> = computed((): boolean => this.variant() === 'auto');
  protected readonly label: Signal<string> = computed((): string => String(this.text()));
  protected readonly removeAriaLabel: Signal<string> = computed(
    (): string => this.removeLabel() ?? this.labels.common.removeItem(this.label())
  );
  protected readonly removeIconColor: Signal<string> = computed((): string =>
    this.isAuto() ? 'currentColor' : 'var(--white)'
  );

  public classes: Signal<string> = computed((): string => {
    const baseClasses =
      'inline-flex items-center text-center gap-1 font-medium rounded-full transition-colors';
    return `${baseClasses} ${this.variantClasses()} ${this.sizeClasses()}`;
  });
}
