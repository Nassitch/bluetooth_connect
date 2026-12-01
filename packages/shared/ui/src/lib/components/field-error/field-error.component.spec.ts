import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, Validators } from '@angular/forms';

import { FieldErrorComponent } from './field-error.component';

describe('FieldErrorComponent', () => {
  let component: FieldErrorComponent;
  let fixture: ComponentFixture<FieldErrorComponent>;

  const message = (): HTMLElement | null => fixture.nativeElement.querySelector('p');

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FieldErrorComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(FieldErrorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render nothing while the control is untouched', () => {
    fixture.componentRef.setInput('control', new FormControl('', Validators.required));
    fixture.detectChanges();

    expect(message()).toBeNull();
  });

  it('should announce the message as an alert carrying the given id', () => {
    const control: FormControl<string | null> = new FormControl('', Validators.required);
    control.markAsTouched();
    fixture.componentRef.setInput('control', control);
    fixture.componentRef.setInput('id', 'email-error');
    fixture.detectChanges();

    expect(message()?.getAttribute('role')).toBe('alert');
    expect(message()?.id).toBe('email-error');
  });
});
