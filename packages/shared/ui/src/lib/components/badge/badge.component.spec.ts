import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BadgeComponent } from './badge.component';
import { AutoColorPipe } from '../../pipes/auto-color.pipe';

describe('BadgeComponent', () => {
  let component: BadgeComponent;
  let fixture: ComponentFixture<BadgeComponent>;

  const badgeElement = (): HTMLSpanElement =>
    fixture.nativeElement.querySelector('span') as HTMLSpanElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BadgeComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BadgeComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('text', 'Badge');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not set an inline background for a named variant', () => {
    expect(badgeElement().style.background).toBe('');
  });

  it('should set a background derived from the first letter for the auto variant', () => {
    const autoColor: AutoColorPipe = new AutoColorPipe();
    const reference: HTMLSpanElement = document.createElement('span');
    reference.style.background = autoColor.transform('Urbanisme');

    fixture.componentRef.setInput('variant', 'auto');
    fixture.componentRef.setInput('text', 'Urbanisme');
    fixture.detectChanges();

    expect(badgeElement().style.background).toBe(reference.style.background);
  });

  it('should accept a numeric text for the auto variant', () => {
    fixture.componentRef.setInput('variant', 'auto');
    fixture.componentRef.setInput('text', 42);
    fixture.detectChanges();

    expect(badgeElement().style.background).not.toBe('');
  });

  it('should emit when the remove button is clicked', () => {
    let removed: boolean = false;
    component.removed.subscribe((): void => {
      removed = true;
    });
    fixture.componentRef.setInput('removable', true);
    fixture.componentRef.setInput('removeLabel', 'Retirer le filtre Pack');
    fixture.detectChanges();

    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    button.click();

    expect(button.getAttribute('aria-label')).toBe('Retirer le filtre Pack');
    expect(removed).toBeTrue();
  });

  it('should name the remove button after the badge by default and show a focus ring', () => {
    fixture.componentRef.setInput('text', 'Maison');
    fixture.componentRef.setInput('removable', true);
    fixture.detectChanges();

    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');

    expect(button.getAttribute('aria-label')).toBe('Retirer Maison');
    expect(button.className).toContain('focus-visible:outline-2');
    expect(button.className).not.toContain('focus:outline-none');
  });

  it('should not animate the dot by default', () => {
    fixture.componentRef.setInput('dot', true);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.animate-ping')).toBeNull();
  });

  it('should animate the dot when pulse is enabled', () => {
    fixture.componentRef.setInput('dot', true);
    fixture.componentRef.setInput('pulse', true);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.animate-ping')).not.toBeNull();
  });
});
