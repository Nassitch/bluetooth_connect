import {
  Injectable,
  OnDestroy,
  signal,
  computed,
  WritableSignal,
  Signal,
  inject,
  PLATFORM_ID,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CookieService } from './cookie.service';
import { ThemeType } from '../enums/theme.enum';
import { Theme } from '../models/theme.type';
import {
  THEME_ATTRIBUTE,
  THEME_TOGGLE_ICON,
  THEME_TOGGLE_TARGET,
} from '../constants/theme.constant';
import { UiLabels } from '../config/ui-labels.interface';
import { UI_LABELS } from '../config/ui-labels.token';
import { UiConfig } from '../config/ui-config.interface';
import { UI_CONFIG } from '../config/ui-config.token';
import { millisecondsUntilNextSwitch, resolveScheduledTheme } from '../utils/theme-schedule.util';

@Injectable({
  providedIn: 'root',
})
export class ThemeService implements OnDestroy {
  private readonly cookieService: CookieService = inject<CookieService>(CookieService);
  private readonly config: UiConfig = inject<UiConfig>(UI_CONFIG);
  private readonly labels: UiLabels = inject<UiLabels>(UI_LABELS);
  private readonly isBrowser: boolean = isPlatformBrowser(inject(PLATFORM_ID));

  private readonly _preference: WritableSignal<ThemeType> = signal<ThemeType>(ThemeType.AUTO);
  private readonly _currentTheme: WritableSignal<Theme> = signal<Theme>(ThemeType.LIGHT);

  private switchTimer: ReturnType<typeof setTimeout> | null = null;

  public readonly preference: Signal<ThemeType> = this._preference.asReadonly();
  public readonly currentTheme: Signal<Theme> = this._currentTheme.asReadonly();
  public readonly isDarkMode: Signal<boolean> = computed(
    (): boolean => this._currentTheme() === ThemeType.DARK
  );
  public readonly toggleIcon: Signal<string> = computed(
    (): string => THEME_TOGGLE_ICON[this._currentTheme()]
  );
  public readonly toggleLabel: Signal<string> = computed(
    (): string => this.labels.theme[THEME_TOGGLE_TARGET[this._currentTheme()]]
  );

  public static initializeAppTheme(): () => void {
    return (): void => {
      const themeService: ThemeService = inject<ThemeService>(ThemeService);
      themeService.initializeTheme();
    };
  }

  public ngOnDestroy(): void {
    this.clearScheduledSwitch();
  }

  public initializeTheme(): void {
    const savedPreference: string | null = this.cookieService.get(this.config.themeCookieName);
    this.applyPreference(this.isThemeType(savedPreference) ? savedPreference : ThemeType.AUTO);
  }

  public setPreference(preference: ThemeType): void {
    this.cookieService.set(this.config.themeCookieName, preference);
    this.applyPreference(preference);
  }

  public toggleTheme(): void {
    this.setPreference(THEME_TOGGLE_TARGET[this._currentTheme()]);
  }

  private applyPreference(preference: ThemeType): void {
    this._preference.set(preference);
    this.applyTheme(preference === ThemeType.AUTO ? resolveScheduledTheme(new Date()) : preference);
    this.scheduleNextSwitch();
  }

  private applyTheme(theme: Theme): void {
    this._currentTheme.set(theme);

    if (!this.isBrowser) {
      return;
    }

    const htmlElement: HTMLElement = document.documentElement;
    htmlElement.setAttribute(THEME_ATTRIBUTE, theme);
    htmlElement.style.colorScheme = theme;
  }

  private scheduleNextSwitch(): void {
    this.clearScheduledSwitch();

    if (!this.isBrowser || this._preference() !== ThemeType.AUTO) {
      return;
    }

    this.switchTimer = setTimeout((): void => {
      this.applyTheme(resolveScheduledTheme(new Date()));
      this.scheduleNextSwitch();
    }, millisecondsUntilNextSwitch(new Date()));
  }

  private clearScheduledSwitch(): void {
    if (this.switchTimer === null) {
      return;
    }

    clearTimeout(this.switchTimer);
    this.switchTimer = null;
  }

  private isThemeType(value: string | null): value is ThemeType {
    return value === ThemeType.LIGHT || value === ThemeType.DARK || value === ThemeType.AUTO;
  }
}
