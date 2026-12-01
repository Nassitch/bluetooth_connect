import { Component, input, InputSignal, output, OutputEmitterRef, inject } from '@angular/core';
import { ButtonComponent } from '../button/button.component';
import { IconComponent } from '../icon/icon.component';
import { UiLabels } from '../../config/ui-labels.interface';
import { UI_LABELS } from '../../config/ui-labels.token';

@Component({
  selector: 'ui-empty-state',
  imports: [ButtonComponent, IconComponent],
  templateUrl: './empty-state.component.html',
  styleUrl: './empty-state.component.css',
})
export class EmptyStateComponent {
  private readonly labels: UiLabels = inject<UiLabels>(UI_LABELS);

  public title: InputSignal<string> = input<string>(this.labels.common.noData);
  public description: InputSignal<string> = input<string>(this.labels.common.emptyDescription);
  public icon: InputSignal<string> = input<string>('search');
  public buttonText: InputSignal<string> = input.required<string>();
  public buttonNext: InputSignal<boolean> = input<boolean>(false);
  public buttonClick: OutputEmitterRef<void> = output<void>();

  public onButtonClick(): void {
    this.buttonClick.emit();
  }
}
