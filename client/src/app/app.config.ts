import {
  ApplicationConfig,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { ThemeService, provideUi } from '@crepuscule/ui';

import { routes } from './app.routes';
import { UpdaterService } from './core/updater/updater.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(),
    provideUi(),
    provideAppInitializer(ThemeService.initializeAppTheme()),
    provideAppInitializer(UpdaterService.initializeStartupCheck()),
  ],
};
