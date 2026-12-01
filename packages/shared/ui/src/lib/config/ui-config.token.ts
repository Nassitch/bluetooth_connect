import { InjectionToken } from '@angular/core';
import { UI_DEFAULT_CONFIG } from './ui-config.constant';
import { UiConfig } from './ui-config.interface';

export const UI_CONFIG: InjectionToken<UiConfig> = new InjectionToken<UiConfig>('UI_CONFIG', {
  providedIn: 'root',
  factory: (): UiConfig => UI_DEFAULT_CONFIG,
});
