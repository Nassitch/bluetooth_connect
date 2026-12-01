import { Component, input, InputSignal, inject } from '@angular/core';
import { Testimonial } from '../../models/testimonial.interface';
import { UiLabels } from '../../config/ui-labels.interface';
import { UI_LABELS } from '../../config/ui-labels.token';

@Component({
  selector: 'ui-review-card',
  imports: [],
  templateUrl: './review-card.component.html',
  styleUrl: './review-card.component.css',
})
export class ReviewCardComponent {
  protected readonly labels: UiLabels = inject<UiLabels>(UI_LABELS);

  public review: InputSignal<Testimonial> = input.required<Testimonial>();
}
