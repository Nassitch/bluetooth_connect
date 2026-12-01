import { EnvironmentProviders, Provider } from '@angular/core';
import { provideUi, UI_FILE_GATEWAY } from '@crepuscule/ui';
import { ShowcaseFileGateway } from './showcase-file-gateway';
import { SHOWCASE_FILE_RULES } from './showcase.constant';

export const provideShowcaseUi = (): (Provider | EnvironmentProviders)[] => [
  provideUi({ fileRules: SHOWCASE_FILE_RULES }),
  { provide: UI_FILE_GATEWAY, useExisting: ShowcaseFileGateway },
];
