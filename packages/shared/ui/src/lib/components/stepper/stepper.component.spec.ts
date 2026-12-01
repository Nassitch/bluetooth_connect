import { Component, Signal, TemplateRef, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StepperComponent } from './stepper.component';

@Component({
  imports: [StepperComponent],
  template: `
    <ng-template #customNext><button class="custom-next">Payer</button></ng-template>
    <ui-stepper [steps]="[]" [nextAction]="withCustomNext ? customNext : null" />
  `,
})
class StepperHostComponent {
  public withCustomNext: boolean = false;
  public readonly customNext: Signal<TemplateRef<unknown>> =
    viewChild.required<TemplateRef<unknown>>('customNext');
}

describe('StepperComponent', () => {
  let component: StepperComponent;
  let fixture: ComponentFixture<StepperComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StepperComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(StepperComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should replace the next button with the provided next action', () => {
    const hostFixture: ComponentFixture<StepperHostComponent> =
      TestBed.createComponent(StepperHostComponent);
    hostFixture.detectChanges();

    const element: HTMLElement = hostFixture.nativeElement;
    expect(element.textContent).toContain('Suivant');
    expect(element.querySelector('.custom-next')).toBeNull();

    hostFixture.componentInstance.withCustomNext = true;
    hostFixture.changeDetectorRef.markForCheck();
    hostFixture.detectChanges();

    expect(element.textContent).not.toContain('Suivant');
    expect(element.querySelector('.custom-next')).not.toBeNull();
  });
});
