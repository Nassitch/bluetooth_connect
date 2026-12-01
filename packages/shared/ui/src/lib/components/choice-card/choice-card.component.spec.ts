import { DebugElement } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { ChoiceCardComponent } from './choice-card.component';
import { ChoiceCardType } from '../../models/choice-card-type.type';
import { IconComponent } from '../icon/icon.component';

describe('ChoiceCardComponent', () => {
  let component: ChoiceCardComponent;
  let fixture: ComponentFixture<ChoiceCardComponent>;
  let emitted: string[];

  const control = (): HTMLElement => fixture.nativeElement.querySelector('.choice-card-control');
  const press = (key: string): KeyboardEvent => {
    const event: KeyboardEvent = new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      cancelable: true,
    });
    control().dispatchEvent(event);
    fixture.detectChanges();
    return event;
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChoiceCardComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ChoiceCardComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('label', 'Davy Ango');
    fixture.componentRef.setInput('value', 'author-id');
    fixture.detectChanges();

    emitted = [];
    component.selected.subscribe((value: string): void => {
      emitted.push(value);
    });
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  const roles: readonly [ChoiceCardType, string][] = [
    ['radio', 'radio'],
    ['checkbox', 'checkbox'],
    ['button', 'button'],
  ];

  roles.forEach(([type, role]: [ChoiceCardType, string]): void => {
    describe(`as a ${type}`, () => {
      beforeEach(() => {
        fixture.componentRef.setInput('type', type);
        fixture.detectChanges();
      });

      it('should make the card itself the focusable control', () => {
        expect(control().getAttribute('role')).toBe(role);
        expect(control().getAttribute('tabindex')).toBe('0');
        expect(control().textContent).toContain('Davy Ango');
      });

      it('should be activated with space and enter', () => {
        expect(press(' ').defaultPrevented).toBeTrue();
        expect(press('Enter').defaultPrevented).toBeTrue();

        expect(emitted).toEqual(['author-id', 'author-id']);
      });

      it('should not nest another interactive role', () => {
        const root: HTMLElement = fixture.nativeElement;
        const roleSelector: string = '[role="radio"], [role="checkbox"], [role="button"]';

        expect(control().querySelector(`button, ${roleSelector}`)).toBeNull();
        expect(root.querySelectorAll(roleSelector).length).toBe(1);
        expect(root.querySelector('ui-check-box')).toBeNull();
      });
    });
  });

  it('should only expose a checked state for radio and checkbox cards', () => {
    fixture.componentRef.setInput('checked', true);
    fixture.detectChanges();
    expect(control().getAttribute('aria-checked')).toBe('true');

    fixture.componentRef.setInput('type', 'button');
    fixture.detectChanges();
    expect(control().hasAttribute('aria-checked')).toBeFalse();
  });

  it('should leave the tab order and ignore the keyboard when disabled', () => {
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();

    press('Enter');
    control().click();

    expect(control().getAttribute('tabindex')).toBe('-1');
    expect(control().getAttribute('aria-disabled')).toBe('true');
    expect(emitted).toEqual([]);
  });

  it('should colour the chevron of a button card with the primary token', () => {
    fixture.componentRef.setInput('type', 'button');
    fixture.detectChanges();

    const chevron: IconComponent | undefined = fixture.debugElement
      .queryAll(By.directive(IconComponent))
      .map((icon: DebugElement): IconComponent => icon.componentInstance as IconComponent)
      .find((icon: IconComponent): boolean => icon.iconName() === 'chevron-right');

    expect(chevron?.color()).toBe('var(--primary)');
  });
});
