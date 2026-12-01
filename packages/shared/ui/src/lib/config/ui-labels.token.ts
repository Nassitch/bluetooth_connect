import { InjectionToken } from '@angular/core';
import { UI_LABELS_FR } from './ui-labels.constant';
import { UiLabels } from './ui-labels.interface';

export const UI_LABELS: InjectionToken<UiLabels> = new InjectionToken<UiLabels>('UI_LABELS', {
  providedIn: 'root',
  factory: (): UiLabels => UI_LABELS_FR,
});
