import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ButtonComponent } from './button.component';

describe('ButtonComponent', () => {
  let component: ButtonComponent;
  let fixture: ComponentFixture<ButtonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ButtonComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should expose the pressed state only when provided', () => {
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');

    expect(button.hasAttribute('aria-pressed')).toBe(false);

    fixture.componentRef.setInput('ariaPressed', true);
    fixture.detectChanges();
    expect(button.getAttribute('aria-pressed')).toBe('true');

    fixture.componentRef.setInput('ariaPressed', false);
    fixture.detectChanges();
    expect(button.getAttribute('aria-pressed')).toBe('false');
  });

  it('should apply the class matching the size', () => {
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');

    fixture.componentRef.setInput('size', 'l');
    fixture.detectChanges();
    expect(button.classList).toContain('btn--l');

    fixture.componentRef.setInput('size', 'full');
    fixture.detectChanges();
    expect(button.classList).toContain('w-full');
    expect(button.classList).not.toContain('btn--l');
  });

  it('should render the default next button with accent color, label and slide arrow', () => {
    fixture.componentRef.setInput('next', true);
    fixture.detectChanges();

    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    expect(button.classList).toContain('e-accent');
    expect(button.classList).toContain('sab');
    expect(button.textContent?.trim()).toBe('Continuer');
  });

  it('should keep only the accent color when a next button has its own label', () => {
    fixture.componentRef.setInput('next', true);
    fixture.componentRef.setInput('label', 'Passer au paiement');
    fixture.detectChanges();

    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    expect(button.classList).toContain('e-accent');
    expect(button.classList).not.toContain('sab');
    expect(button.textContent?.trim()).toBe('Passer au paiement');
  });
});
