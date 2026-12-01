import { Component, inject, Signal } from '@angular/core';
import { ThemeService } from '../../services/theme.service';
import { ButtonComponent } from '../button/button.component';

@Component({
  selector: 'ui-theme-toggle',
  imports: [ButtonComponent],
  templateUrl: './theme-toggle.component.html',
  styleUrl: './theme-toggle.component.css',
})
export class ThemeToggleComponent {
  private themeService: ThemeService = inject<ThemeService>(ThemeService);

  public iconName: Signal<string> = this.themeService.toggleIcon;

  public ariaLabel: Signal<string> = this.themeService.toggleLabel;

  public toggleTheme(): void {
    this.themeService.toggleTheme();
  }
}
