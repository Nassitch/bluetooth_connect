import { Component, Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AbstractControl, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { InputComponent } from '../components/input/input.component';
import { InputNumberComponent } from '../components/input-number/input-number.component';
import { SelectComponent } from '../components/select/select.component';
import { TextAreaComponent } from '../components/text-area/text-area.component';

abstract class FieldHost {
  public abstract readonly first: AbstractControl;
  public abstract readonly second: AbstractControl;
}

@Component({
  imports: [ReactiveFormsModule, InputComponent],
  template: `
    <ui-input label="Nom" [formControl]="first" [control]="first" />
    <ui-input label="Nom" [formControl]="second" [control]="second" />
  `,
})
class InputHostComponent extends FieldHost {
  public readonly first: FormControl<string> = new FormControl<string>('', {
    nonNullable: true,
    validators: Validators.required,
  });
  public readonly second: FormControl<string> = new FormControl<string>('', { nonNullable: true });
}

@Component({
  imports: [ReactiveFormsModule, TextAreaComponent],
  template: `
    <ui-text-area label="Message" [formControl]="first" [control]="first" />
    <ui-text-area label="Message" [formControl]="second" [control]="second" />
  `,
})
class TextAreaHostComponent extends FieldHost {
  public readonly first: FormControl<string> = new FormControl<string>('', {
    nonNullable: true,
    validators: Validators.required,
  });
  public readonly second: FormControl<string> = new FormControl<string>('', { nonNullable: true });
}

@Component({
  imports: [ReactiveFormsModule, InputNumberComponent],
  template: `
    <ui-input-number label="Surface" [formControl]="first" [control]="first" />
    <ui-input-number label="Surface" [formControl]="second" [control]="second" />
  `,
})
class InputNumberHostComponent extends FieldHost {
  public readonly first: FormControl<number> = new FormControl<number>(0, {
    nonNullable: true,
    validators: Validators.min(1),
  });
  public readonly second: FormControl<number> = new FormControl<number>(0, { nonNullable: true });
}

@Component({
  imports: [ReactiveFormsModule, SelectComponent],
  template: `
    <ui-select label="Type" [options]="options" [formControl]="first" [control]="first" />
    <ui-select label="Type" [options]="options" [formControl]="second" [control]="second" />
  `,
})
class SelectHostComponent extends FieldHost {
  public readonly options: string[] = ['Maison', 'Garage'];
  public readonly first: FormControl<string | null> = new FormControl<string | null>(
    null,
    Validators.required
  );
  public readonly second: FormControl<string | null> = new FormControl<string | null>(null);
}

const FIELD_CASES: readonly [string, Type<FieldHost>, string][] = [
  ['ui-input', InputHostComponent, 'input'],
  ['ui-text-area', TextAreaHostComponent, 'textarea'],
  ['ui-input-number', InputNumberHostComponent, 'input'],
  ['ui-select', SelectHostComponent, 'button[role="combobox"]'],
];

FIELD_CASES.forEach(([name, host, fieldSelector]: [string, Type<FieldHost>, string]): void => {
  describe(`${name} accessibility`, () => {
    let fixture: ComponentFixture<FieldHost>;

    const fields = (): HTMLElement[] =>
      Array.from(fixture.nativeElement.querySelectorAll(fieldSelector));

    beforeEach(async () => {
      await TestBed.configureTestingModule({ imports: [host] }).compileComponents();
      fixture = TestBed.createComponent(host);
      fixture.detectChanges();
    });

    it('should give two fields with the same label distinct ids bound to their label', () => {
      const [first, second]: HTMLElement[] = fields();

      expect(first.id).toBeTruthy();
      expect(first.id).not.toBe(second.id);
      fields().forEach((field: HTMLElement): void => {
        expect(fixture.nativeElement.querySelector(`label[for="${field.id}"]`)).not.toBeNull();
      });
    });

    it('should not flag nor describe a field that is untouched', () => {
      const [first]: HTMLElement[] = fields();

      expect(first.getAttribute('aria-invalid')).toBe('false');
      expect(first.hasAttribute('aria-describedby')).toBeFalse();
    });

    it('should flag the field and link its announced error once invalid and touched', () => {
      fixture.componentInstance.first.markAsTouched();
      fixture.detectChanges();

      const [first, second]: HTMLElement[] = fields();
      const errorId: string | null = first.getAttribute('aria-describedby');
      const error: HTMLElement | null = errorId
        ? fixture.nativeElement.querySelector(`#${errorId}`)
        : null;

      expect(first.getAttribute('aria-invalid')).toBe('true');
      expect(errorId).toBe(`${first.id}-error`);
      expect(error?.getAttribute('role')).toBe('alert');
      expect(second.hasAttribute('aria-describedby')).toBeFalse();
    });

    it('should remove the error link once the field becomes valid', () => {
      const control: AbstractControl = fixture.componentInstance.first;
      control.markAsTouched();
      fixture.detectChanges();

      control.clearValidators();
      control.updateValueAndValidity();
      fixture.detectChanges();

      const [first]: HTMLElement[] = fields();
      expect(first.getAttribute('aria-invalid')).toBe('false');
      expect(first.hasAttribute('aria-describedby')).toBeFalse();
    });
  });
});
