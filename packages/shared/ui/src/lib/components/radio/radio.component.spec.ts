import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RadioComponent } from './radio.component';

describe('RadioComponent', () => {
  let component: RadioComponent;
  let fixture: ComponentFixture<RadioComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RadioComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RadioComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render a focusable radio by default', () => {
    fixture.componentRef.setInput('checked', true);
    fixture.detectChanges();

    const radio: HTMLButtonElement = fixture.nativeElement.querySelector('button[role="radio"]');
    expect(radio.getAttribute('aria-checked')).toBe('true');
    expect(radio.hasAttribute('data-checked')).toBeTrue();
  });

  it('should render a hidden, non focusable indicator when decorative', () => {
    fixture.componentRef.setInput('decorative', true);
    fixture.componentRef.setInput('checked', true);
    fixture.detectChanges();

    const indicator: HTMLElement = fixture.nativeElement.querySelector('[data-slot="radio-group-item"]');
    expect(fixture.nativeElement.querySelector('button, [role="radio"]')).toBeNull();
    expect(indicator.getAttribute('aria-hidden')).toBe('true');
    expect(indicator.hasAttribute('data-checked')).toBeTrue();
  });
});
