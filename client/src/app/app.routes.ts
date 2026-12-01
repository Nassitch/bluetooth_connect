import { Routes } from '@angular/router';

import { APPLICATION_TITLE, DEVICE_ADDRESS_PARAMETER, ROUTE_PATHS } from './app.constants';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: ROUTE_PATHS.devices },
  {
    path: ROUTE_PATHS.devices,
    title: `Appareils · ${APPLICATION_TITLE}`,
    loadComponent: () =>
      import('./features/devices/devices-page/devices-page').then((module) => module.DevicesPage),
  },
  {
    path: `${ROUTE_PATHS.devices}/:${DEVICE_ADDRESS_PARAMETER}`,
    title: `Inspection · ${APPLICATION_TITLE}`,
    loadComponent: () =>
      import('./features/devices/device-details-page/device-details-page').then(
        (module) => module.DeviceDetailsPage,
      ),
  },
  {
    path: ROUTE_PATHS.history,
    title: `Historique · ${APPLICATION_TITLE}`,
    loadComponent: () =>
      import('./features/history/history-page/history-page').then((module) => module.HistoryPage),
  },
  {
    path: ROUTE_PATHS.settings,
    title: `Réglages · ${APPLICATION_TITLE}`,
    loadComponent: () =>
      import('./features/settings/settings-page/settings-page').then(
        (module) => module.SettingsPage,
      ),
  },
  { path: '**', redirectTo: ROUTE_PATHS.devices },
];
