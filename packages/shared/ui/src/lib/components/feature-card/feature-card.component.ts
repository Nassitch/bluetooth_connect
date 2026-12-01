import { Component, computed, input, InputSignal, Signal, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FEATURE_CARD_STYLE_MAP } from '../../constants/feature-card.constant';
import { ButtonLink } from '../../models/button-link.type';
import { FeatureCardStyle } from '../../models/feature-card-style.interface';
import { FeatureCardTone } from '../../models/feature-card-tone.type';
import { IconComponent } from '../icon/icon.component';
import { UiLabels } from '../../config/ui-labels.interface';
import { UI_LABELS } from '../../config/ui-labels.token';

@Component({
  selector: 'ui-feature-card',
  imports: [RouterLink, IconComponent],
  templateUrl: './feature-card.component.html',
  styleUrl: './feature-card.component.css',
  host: { class: 'block h-full' },
})
export class FeatureCardComponent {
  private readonly labels: UiLabels = inject<UiLabels>(UI_LABELS);

  public title: InputSignal<string> = input.required<string>();
  public description: InputSignal<string> = input.required<string>();
  public icon: InputSignal<string> = input.required<string>();
  public tone: InputSignal<FeatureCardTone> = input<FeatureCardTone>('green');
  public label: InputSignal<string | undefined> = input<string | undefined>();
  public link: InputSignal<ButtonLink | undefined> = input<ButtonLink | undefined>();
  public linkLabel: InputSignal<string> = input<string>(this.labels.common.learnMore);

  protected readonly style: Signal<FeatureCardStyle | undefined> = computed(
    (): FeatureCardStyle | undefined => FEATURE_CARD_STYLE_MAP.get(this.tone())
  );
}
