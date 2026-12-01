import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl } from '@angular/forms';

import { InputComponent } from './input.component';

describe('InputComponent', () => {
  let component: InputComponent;
  let fixture: ComponentFixture<InputComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InputComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(InputComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('label', 'Adresse');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('autocomplete keyboard', () => {
    let changes: string[];

    const field = (): HTMLInputElement =>
      fixture.nativeElement.querySelector('input') as HTMLInputElement;
    const type = (text: string): void => {
      field().value = text;
      field().dispatchEvent(new Event('input'));
      fixture.detectChanges();
    };
    const press = (key: string): void => {
      field().dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
      fixture.detectChanges();
    };
    const listbox = (): HTMLElement | null =>
      fixture.nativeElement.querySelector('[role="listbox"]');

    beforeEach(() => {
      changes = [];
      fixture.componentRef.setInput('type', 'autocomplete');
      fixture.componentRef.setInput('options', ['Rue de la Paix', 'Rue du Port', 'Avenue Foch']);
      component.registerOnChange((value: string): number => changes.push(value));
      fixture.detectChanges();
    });

    it('should expose the listbox and the active option to assistive technologies', () => {
      type('Rue');
      press('ArrowDown');

      const active: HTMLElement | null = fixture.nativeElement.querySelector('[data-active]');
      expect(field().getAttribute('aria-expanded')).toBe('true');
      expect(field().getAttribute('aria-controls')).toBe(listbox()?.id ?? '');
      expect(field().getAttribute('aria-activedescendant')).toBe(active?.id ?? '');
      expect(active?.textContent).toContain('Rue de la Paix');
    });

    it('should select the active suggestion with enter', () => {
      type('Rue');
      press('ArrowDown');
      press('ArrowDown');
      press('Enter');

      expect(changes.at(-1)).toBe('Rue du Port');
      expect(listbox()).toBeNull();
    });

    it('should close on escape without letting it reach a parent dialog', () => {
      let reachedParent: boolean = false;
      fixture.nativeElement.addEventListener('keydown', (): boolean => (reachedParent = true));
      type('Rue');

      press('Escape');

      expect(listbox()).toBeNull();
      expect(reachedParent).toBeFalse();
    });

    it('should close on a click outside the field', async () => {
      type('Rue');
      await fixture.whenStable();

      document.body.click();
      fixture.detectChanges();

      expect(listbox()).toBeNull();
    });
  });

  describe('labelling', () => {
    const field = (): HTMLInputElement =>
      fixture.nativeElement.querySelector('input') as HTMLInputElement;

    it('should bind the autocomplete label to its field', () => {
      fixture.componentRef.setInput('type', 'autocomplete');
      fixture.detectChanges();

      const label: HTMLLabelElement = fixture.nativeElement.querySelector('label');
      expect(label.htmlFor).toBe(field().id);
    });

    it('should name a search field from its label', () => {
      fixture.componentRef.setInput('type', 'search');
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('label')).toBeNull();
      expect(field().getAttribute('aria-label')).toBe('Adresse');
    });

    it('should keep the id given by the consumer', () => {
      fixture.componentRef.setInput('id', 'address');
      fixture.detectChanges();

      expect(field().id).toBe('address');
      expect(fixture.nativeElement.querySelector('label').htmlFor).toBe('address');
    });
  });

  describe('password', () => {
    const toggle = (): HTMLButtonElement =>
      fixture.nativeElement.querySelector('button') as HTMLButtonElement;

    beforeEach(() => {
      fixture.componentRef.setInput('type', 'password');
      fixture.detectChanges();
    });

    it('should name the visibility button and expose its pressed state', () => {
      expect(toggle().getAttribute('aria-label')).toBe('Afficher le mot de passe');
      expect(toggle().getAttribute('aria-pressed')).toBe('false');

      toggle().click();
      fixture.detectChanges();

      expect(toggle().getAttribute('aria-pressed')).toBe('true');
      expect(fixture.nativeElement.querySelector('input').type).toBe('text');
    });

    it('should describe the field with the requirements and spell out each state', () => {
      const control: FormControl<string | null> = new FormControl('abc');
      control.setErrors({
        strongPassword: {
          hasUpperCase: false,
          hasLowerCase: true,
          hasNumeric: false,
          hasSpecialChar: false,
          hasMinLength: false,
          hasMaxLength: true,
          hasAllowedChars: true,
          minLength: 8,
          maxLength: 64,
        },
      });
      control.markAsTouched();
      fixture.componentRef.setInput('control', control);
      fixture.detectChanges();

      const field: HTMLInputElement = fixture.nativeElement.querySelector('input');
      const rules: HTMLElement = fixture.nativeElement.querySelector(
        `#${field.getAttribute('aria-describedby')}`
      );
      const items: HTMLLIElement[] = Array.from(rules.querySelectorAll('li'));

      expect(field.getAttribute('aria-invalid')).toBe('true');
      expect(items[0].querySelector('[aria-hidden="true"]')?.textContent?.trim()).toBe('x');
      expect(items[0].querySelector('.sr-only')?.textContent?.trim()).toBe('non respectée');
      expect(items[1].querySelector('.sr-only')?.textContent?.trim()).toBe('respectée');
      expect(rules.querySelector('[class="✓"], [class="x"]')).toBeNull();
    });
  });
});
