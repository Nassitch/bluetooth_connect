import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ThemeToggleComponent, ToastComponent } from '@crepuscule/ui';

@Component({
  selector: 'app-showcase',
  imports: [RouterOutlet, ThemeToggleComponent, ToastComponent],
  templateUrl: './showcase.component.html',
  styleUrl: './showcase.component.css',
})
export class ShowcaseComponent {}
