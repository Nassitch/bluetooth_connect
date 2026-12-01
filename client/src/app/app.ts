import { Component, Signal, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { Tab, TabsComponent, ThemeToggleComponent, ToastComponent } from '@crepuscule/ui';
import { filter, map } from 'rxjs';

import { NAVIGATION_TABS, ROUTE_PATHS, URL_SEGMENT_PATTERN } from './app.constants';
import { SplashScreenComponent } from './core/layout/splash-screen/splash-screen.component';
import { UpdaterService } from './core/updater/updater.service';
import { Brand } from './shared/ui/brand/brand';

@Component({
  selector: 'bc-root',
  imports: [Brand, RouterOutlet, SplashScreenComponent, TabsComponent, ThemeToggleComponent, ToastComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private readonly router: Router = inject<Router>(Router);

  protected readonly updater: UpdaterService = inject<UpdaterService>(UpdaterService);
  protected readonly tabs: Tab[] = NAVIGATION_TABS;

  protected readonly activeTab: Signal<string> = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map((event: NavigationEnd): string => URL_SEGMENT_PATTERN.exec(event.urlAfterRedirects)?.[1] ?? ''),
    ),
    { initialValue: ROUTE_PATHS.devices },
  );

  protected navigate(path: string): void {
    void this.router.navigate([path]);
  }
}
