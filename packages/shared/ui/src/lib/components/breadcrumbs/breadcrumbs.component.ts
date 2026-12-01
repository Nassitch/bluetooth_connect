import { Component, input, InputSignal, inject } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Breadcrumb } from '../../models/breadcrumbs.interface';
import { IconComponent } from '../icon/icon.component';
import { UiLabels } from '../../config/ui-labels.interface';
import { UI_LABELS } from '../../config/ui-labels.token';

@Component({
  selector: 'ui-breadcrumbs',
  imports: [RouterLink, IconComponent, NgTemplateOutlet],
  templateUrl: './breadcrumbs.component.html',
  styleUrl: './breadcrumbs.component.css',
})
export class BreadcrumbsComponent {
  protected readonly labels: UiLabels = inject<UiLabels>(UI_LABELS);

  public items: InputSignal<Breadcrumb[]> = input.required<Breadcrumb[]>();
  public showHome: InputSignal<boolean> = input<boolean>(true);
}
