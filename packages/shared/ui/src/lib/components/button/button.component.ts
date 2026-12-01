import { Component, computed, inject, input, InputSignal, Signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { Params, RouterLink } from '@angular/router';
import { SizeType } from '../../models/size.type';

import { IconComponent } from '../icon/icon.component';
import { ColorType } from '../../models/color.type';
import { TooltipDirective } from '../../directives/tooltip.directive';
import { Position } from '../../models/position.type';
import { mapSignal } from '../../utils/map-signal.util';
import {
  BUTTON_COLOR_MAP,
  BUTTON_ICON_SIZE_MAP,
  BUTTON_SIZE_MAP,
  ICON_BUTTON_COLOR_MAP,
} from '../../constants/style-maps.constant';
import { ToastService } from '../../services/toast.service';
import { SpinnerComponent } from '../spinner/spinner.component';
import { IconType } from '../../models/icon-type.interface';
import { ButtonSlideType } from '../../models/button-slide.type';
import { ButtonLink } from '../../models/button-link.type';
import { ButtonSizeType } from '../../models/button-size.type';
import { ButtonColorType } from '../../models/button-color.type';
import { ButtonNextDefaults } from '../../models/button-next.interface';
import { NEXT_BUTTON_COLOR, NEXT_BUTTON_DEFAULTS } from '../../constants/button-next.constant';
import { UiLabels } from '../../config/ui-labels.interface';
import { UI_LABELS } from '../../config/ui-labels.token';

@Component({
  selector: 'ui-button',
  imports: [IconComponent, TooltipDirective, SpinnerComponent, RouterLink, NgTemplateOutlet],
  templateUrl: './button.component.html',
  styleUrl: './button.component.css',
  host: {
    '[class.pointer-events-none]': 'isInactive()',
  },
})
export class ButtonComponent {
  private readonly labels: UiLabels = inject<UiLabels>(UI_LABELS);

  public label: InputSignal<string> = input<string>('');
  public loading: InputSignal<boolean> = input<boolean>(false);
  public type: InputSignal<'button' | 'submit' | 'reset'> = input<'button' | 'submit' | 'reset'>(
    'button'
  );
  public color: InputSignal<ButtonColorType> = input<ButtonColorType>('primary');
  public next: InputSignal<boolean> = input<boolean>(false);
  public size: InputSignal<ButtonSizeType> = input<ButtonSizeType>('s');
  public icon: InputSignal<IconType | undefined> = input<IconType | undefined>();
  public iconOnly: InputSignal<boolean> = input<boolean>(false);
  public rounded: InputSignal<boolean> = input<boolean>(false);
  public disabled: InputSignal<boolean> = input<boolean>(false);
  public tooltip: InputSignal<string | undefined> = input<string | undefined>();
  public tooltipPosition: InputSignal<Position> = input<Position>('bottom');
  public tooltipDelay: InputSignal<number> = input<number>(200);
  public copyText: InputSignal<string | undefined> = input<string | undefined>();
  public ariaLabel: InputSignal<string | undefined> = input<string | undefined>(undefined);
  public ariaExpanded: InputSignal<boolean | undefined> = input<boolean | undefined>(undefined);
  public ariaPressed: InputSignal<boolean | undefined> = input<boolean | undefined>(undefined);
  public ariaHasPopup: InputSignal<string | undefined> = input<string | undefined>(undefined);
  public slide: InputSignal<ButtonSlideType> = input<ButtonSlideType>(false);
  public link: InputSignal<ButtonLink | undefined> = input<ButtonLink | undefined>();
  public queryParams: InputSignal<Params | undefined> = input<Params | undefined>();

  public readonly isInactive: Signal<boolean> = computed(
    (): boolean => this.loading() || this.disabled()
  );

  private readonly toastService: ToastService = inject(ToastService);

  private readonly colorMap: Map<ColorType, string> = BUTTON_COLOR_MAP;

  private readonly nextDefaults: Signal<ButtonNextDefaults | null> = computed(
    (): ButtonNextDefaults | null => (this.next() && !this.label() ? NEXT_BUTTON_DEFAULTS : null)
  );

  protected readonly effectiveLabel: Signal<string> = computed(
    (): string => (this.nextDefaults() ? this.labels.common.continue : this.label())
  );

  private readonly effectiveSlide: Signal<ButtonSlideType> = computed(
    (): ButtonSlideType => this.nextDefaults()?.slide ?? this.slide()
  );

  private readonly effectiveIcon: Signal<IconType | undefined> = computed(
    (): IconType | undefined => this.nextDefaults()?.icon ?? this.icon()
  );

  private readonly effectiveColor: Signal<ColorType> = computed((): ColorType =>
    this.next() ? NEXT_BUTTON_COLOR : this.color()
  );

  protected currentSize: Signal<string> = mapSignal(this.size, BUTTON_SIZE_MAP);

  private readonly iconSize: Signal<SizeType> = mapSignal<ButtonSizeType, SizeType>(
    this.size,
    BUTTON_ICON_SIZE_MAP,
    's'
  );

  protected currentColor: Signal<string> = computed((): string => {
    return this.colorMap.get(this.effectiveColor()) ?? '';
  });

  protected isCopyMode: Signal<boolean> = computed((): boolean => !!this.copyText());

  protected effectiveIconOnly: Signal<boolean> = computed(
    (): boolean => this.iconOnly() || this.isCopyMode()
  );

  protected iconOnlyClass: Signal<string> = computed((): string =>
    this.effectiveIconOnly() ? ' icon-only' : ''
  );

  protected effectiveIconConfig = computed<IconType | null>(() => {
    if (this.isCopyMode()) {
      return {
        name: 'copy',
        position: 'right',
        color: 'var-(--text-primary)',
        size: this.iconSize(),
        custom: false,
      };
    }
    const icon = this.effectiveIcon();
    if (!icon) return null;
    return {
      ...icon,
      position: icon.position ?? 'left',
      color: icon.color ?? this.getIconColorFromButtonColor(),
      size: icon.size ?? this.iconSize(),
      custom: icon.custom ?? false,
    };
  });

  protected effectiveTooltip: Signal<string | undefined> = computed(
    (): string | undefined =>
      this.copyText() ?? this.tooltip() ?? (this.iconOnly() ? this.effectiveLabel() : undefined)
  );

  protected isSlideMode: Signal<boolean> = computed(
    (): boolean => this.effectiveSlide() === 'forward' || this.effectiveSlide() === 'back'
  );

  protected slideIconConfig: Signal<IconType | null> = computed(() => {
    if (!this.isSlideMode()) return null;
    const cfg = this.effectiveIconConfig();
    if (!cfg) return null;
    return { ...cfg, size: 'xs' as SizeType };
  });

  protected slideClass: Signal<string> = computed((): string => {
    if (this.effectiveSlide() === 'center') return ' sib';
    if (!this.isSlideMode()) return '';
    return this.effectiveSlide() === 'back' ? ' sab sab--back' : ' sab';
  });

  protected classes: Signal<string> = computed(
    (): string =>
      'btn hover:opacity-20' +
      this.currentColor() +
      this.currentSize() +
      this.iconOnlyClass() +
      (this.rounded() ? ' btn--rounded' : '') +
      this.slideClass() +
      (this.loading() ? ' btn--loading' : '')
  );

  public handleClick(event: MouseEvent): void {
    if (this.isInactive()) {
      event.stopPropagation();
      event.preventDefault();
      return;
    }

    if (this.isCopyMode() && this.copyText()) {
      event.stopPropagation();
      this.copyToClipboard(this.copyText()!);
    }
  }

  private async copyToClipboard(text: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(text);
      this.toastService.success(this.labels.feedback.copySuccess);
    } catch {
      this.toastService.error(this.labels.feedback.copyError);
    }
  }

  private getIconColorFromButtonColor(): string {
    return ICON_BUTTON_COLOR_MAP.get(this.effectiveColor()) ?? 'currentColor';
  }
}
