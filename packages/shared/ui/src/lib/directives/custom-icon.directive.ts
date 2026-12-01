import { computed, Directive, effect, inject, input, InputSignal, Signal } from '@angular/core';
import { SafeHtml } from '@angular/platform-browser';
import { ICON_CUSTOM_PREFIX } from '../constants/icon.constant';
import { IconService } from '../services/icon.service';

@Directive({
  selector: '[uiCustomIcon]',
  host: { '[innerHTML]': 'markup()' },
})
export class CustomIconDirective {
  public readonly uiCustomIcon: InputSignal<string> = input.required<string>();

  private readonly iconService: IconService = inject<IconService>(IconService);

  private readonly iconPath: Signal<string> = computed(
    (): string => `${ICON_CUSTOM_PREFIX}${this.uiCustomIcon()}`
  );

  protected readonly markup: Signal<SafeHtml | null> = computed(
    (): SafeHtml | null => this.iconService.icons().get(this.iconPath()) ?? null
  );

  constructor() {
    effect((): void => {
      this.iconService.load(this.iconPath());
    });
  }
}
