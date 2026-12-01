import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { UI_DEFAULT_CONFIG } from './ui-config.constant';
import { UiConfig } from './ui-config.interface';
import { UI_CONFIG } from './ui-config.token';
import { UI_LABELS_FR } from './ui-labels.constant';
import { UI_LABELS } from './ui-labels.token';
import { mergeUiLabels } from './ui-labels.util';
import { UiOptions } from './ui-options.interface';

export const provideUi = ({ labels, ...config }: UiOptions = {}): EnvironmentProviders =>
  makeEnvironmentProviders([
    { provide: UI_CONFIG, useValue: { ...UI_DEFAULT_CONFIG, ...config } satisfies UiConfig },
    { provide: UI_LABELS, useValue: mergeUiLabels(UI_LABELS_FR, labels) },
  ]);
