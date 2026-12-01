import {
  Component,
  effect,
  input,
  signal,
  computed,
  output,
  Signal,
  InputSignal,
  WritableSignal,
  OutputEmitterRef,
  TemplateRef,
  inject,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { Step, StepperOrientation } from '../../models/stepper.interface';
import { ButtonComponent } from '../button/button.component';
import { IconComponent } from '../icon/icon.component';
import { TooltipDirective } from '../../directives/tooltip.directive';
import { UiLabels } from '../../config/ui-labels.interface';
import { UI_LABELS } from '../../config/ui-labels.token';

@Component({
  selector: 'ui-stepper',
  imports: [NgTemplateOutlet, ButtonComponent, IconComponent, TooltipDirective],
  templateUrl: './stepper.component.html',
  styleUrl: './stepper.component.css',
})
export class StepperComponent {
  protected readonly labels: UiLabels = inject<UiLabels>(UI_LABELS);

  public steps: InputSignal<Step[]> = input.required<Step[]>();
  public orientation: InputSignal<StepperOrientation> = input<StepperOrientation>('horizontal');
  public linear: InputSignal<boolean> = input<boolean>(true);
  public activeIndex: InputSignal<number | undefined> = input<number | undefined>(undefined);
  public busy: InputSignal<boolean> = input<boolean>(false);
  public nextAction: InputSignal<TemplateRef<unknown> | null> = input<TemplateRef<unknown> | null>(
    null
  );

  private _currentStepIndex: WritableSignal<number> = signal<number>(0);
  public readonly currentStepIndex: Signal<number> = this._currentStepIndex.asReadonly();

  private readonly _pendingStepIndex: WritableSignal<number | null> = signal<number | null>(null);

  private readonly _isControlled: Signal<boolean> = computed(
    (): boolean => this.activeIndex() !== undefined
  );

  private readonly _syncActiveIndex = effect((): void => {
    const index: number | undefined = this.activeIndex();
    if (index !== undefined) {
      this._currentStepIndex.set(index);
      this._pendingStepIndex.set(null);
    }
  });

  public readonly nextLoading: Signal<boolean> = computed((): boolean => {
    const pending: number | null = this._pendingStepIndex();
    return this.busy() && pending !== null && pending > this._currentStepIndex();
  });

  public readonly previousLoading: Signal<boolean> = computed((): boolean => {
    const pending: number | null = this._pendingStepIndex();
    return this.busy() && pending !== null && pending < this._currentStepIndex();
  });

  public stepChange: OutputEmitterRef<{ step: Step; index: number }> = output<{
    step: Step;
    index: number;
  }>();

  public invalidNext: OutputEmitterRef<void> = output<void>();

  public currentStep: Signal<Step | undefined> = computed<Step | undefined>((): Step => {
    return this.steps()[this._currentStepIndex()];
  });

  public hasNext: Signal<boolean> = computed<boolean>(
    (): boolean => this._currentStepIndex() < this.steps().length - 1
  );

  public canGoNext: Signal<boolean> = computed<boolean>((): boolean => {
    return this.hasNext() && this.currentStep()?.valid !== false;
  });

  public canGoPrevious: Signal<boolean> = computed<boolean>((): boolean => {
    return this._currentStepIndex() > 0;
  });

  public next(): void {
    if (this.hasNext() && !this.canGoNext() && !this.busy()) {
      this.invalidNext.emit();
      return;
    }
    this._requestStep(this._currentStepIndex() + 1, this.canGoNext());
  }

  public previous(): void {
    this._requestStep(this._currentStepIndex() - 1, this.canGoPrevious());
  }

  public goToStep(index: number): void {
    this._requestStep(
      index,
      index >= 0 && index < this.steps().length && this.isStepClickable(index)
    );
  }

  public isStepActive(index: number): boolean {
    return this._currentStepIndex() === index;
  }

  public isStepClickable(index: number): boolean {
    if (index <= this._currentStepIndex()) {
      return true;
    }

    if (this.linear()) {
      const allPreviousCompleted: boolean = this.steps()
        .slice(0, index)
        .every((step: Step): boolean | undefined => step.completed);
      if (!allPreviousCompleted) {
        return false;
      }
    }

    return this.steps()
      .slice(this._currentStepIndex(), index)
      .every((step: Step): boolean => step.valid !== false);
  }

  private _requestStep(index: number, allowed: boolean): void {
    if (!allowed || this.busy()) {
      return;
    }

    this._pendingStepIndex.set(index);
    if (!this._isControlled()) {
      this._currentStepIndex.set(index);
    }
    this.stepChange.emit({ step: this.steps()[index], index });
  }
}
