import { Routes } from '@angular/router';

export const SHOWCASE_ROUTES: Routes = [
  {
    path: '',
    title: '@crepuscule/ui',
    loadComponent: () =>
      import('./design-system/design-system.component').then(
        (m: typeof import('./design-system/design-system.component')) => m.DesignSystemComponent
      ),
  },
  { path: '**', redirectTo: '' },
];
