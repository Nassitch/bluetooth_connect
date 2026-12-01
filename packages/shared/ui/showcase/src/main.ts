import { bootstrapApplication } from '@angular/platform-browser';
import { ShowcaseComponent } from './app/showcase.component';
import { showcaseConfig } from './app/showcase.config';

bootstrapApplication(ShowcaseComponent, showcaseConfig).catch((error: unknown): void => {
  console.error(error);
});
