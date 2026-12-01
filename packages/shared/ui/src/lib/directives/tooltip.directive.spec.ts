import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TooltipDirective } from './tooltip.directive';

@Component({
  imports: [TooltipDirective],
  template: `
    <button id="described" type="button" [uiTooltip]="'Télécharger le fichier'">Fichier</button>
    <button id="labelled" type="button" aria-label="Fermer" [uiTooltip]="'Fermer'">×</button>
  `,
})
class TooltipHostComponent {}

describe('TooltipDirective', () => {
  let fixture: ComponentFixture<TooltipHostComponent>;

  const button = (id: string): HTMLButtonElement =>
    fixture.nativeElement.querySelector(`#${id}`) as HTMLButtonElement;
  const tooltip = (): HTMLElement | null => document.body.querySelector('[role="tooltip"]');

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TooltipHostComponent] }).compileComponents();
    fixture = TestBed.createComponent(TooltipHostComponent);
    fixture.detectChanges();
  });

  afterEach(() => fixture.destroy());

  it('should show on keyboard focus and describe its host', async () => {
    spyOn(button('described'), 'matches').and.returnValue(true);

    button('described').dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    await fixture.whenStable();

    expect(tooltip()?.textContent).toBe('Télécharger le fichier');
    expect(button('described').getAttribute('aria-describedby')).toBe(tooltip()?.id ?? '');
  });

  it('should not duplicate a description already given by the label', async () => {
    spyOn(button('labelled'), 'matches').and.returnValue(true);

    button('labelled').dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    await fixture.whenStable();

    expect(tooltip()).not.toBeNull();
    expect(button('labelled').hasAttribute('aria-describedby')).toBeFalse();
  });

  it('should hide on escape and on blur', async () => {
    spyOn(button('described'), 'matches').and.returnValue(true);
    button('described').dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    await fixture.whenStable();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(tooltip()).toBeNull();
    expect(button('described').hasAttribute('aria-describedby')).toBeFalse();

    button('described').dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    button('described').dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    await fixture.whenStable();
    expect(tooltip()).toBeNull();
  });
});
