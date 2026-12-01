import {
  ApplicationConfig,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { ThemeService } from '@crepuscule/ui';
import { provideShowcaseUi } from './config/showcase.providers';
import { SHOWCASE_ROUTES } from './showcase.routes';

export const showcaseConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(SHOWCASE_ROUTES),
    provideHttpClient(),
    ...provideShowcaseUi(),
    provideAppInitializer(ThemeService.initializeAppTheme()),
  ],
};
