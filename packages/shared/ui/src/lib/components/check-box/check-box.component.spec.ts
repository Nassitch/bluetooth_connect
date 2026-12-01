import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CheckBoxComponent } from './check-box.component';

describe('CheckBoxComponent', () => {
  let component: CheckBoxComponent;
  let fixture: ComponentFixture<CheckBoxComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CheckBoxComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CheckBoxComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should apply the dark background class when darkTheme is enabled', () => {
    fixture.componentRef.setInput('darkTheme', true);
    fixture.detectChanges();

    const checkbox: HTMLElement = fixture.nativeElement.querySelector('.custom-checkbox');
    expect(checkbox.classList).toContain('bg-dark');
  });

  it('should flag the checkbox as invalid only when requested', () => {
    const checkbox: HTMLElement = fixture.nativeElement.querySelector('.custom-checkbox');
    expect(checkbox.hasAttribute('aria-invalid')).toBe(false);

    fixture.componentRef.setInput('invalid', true);
    fixture.detectChanges();

    expect(checkbox.getAttribute('aria-invalid')).toBe('true');
  });

  it('should toggle when clicking the projected text', () => {
    const paragraph: HTMLParagraphElement = document.createElement('p');
    const event: MouseEvent = new MouseEvent('click');
    Object.defineProperty(event, 'target', { value: paragraph });

    component.toggleFromContent(event);

    expect(component.value()).toBe(true);
  });

  it('should not toggle when clicking a link inside the projected text', () => {
    const link: HTMLAnchorElement = document.createElement('a');
    const event: MouseEvent = new MouseEvent('click');
    Object.defineProperty(event, 'target', { value: link });

    component.toggleFromContent(event);

    expect(component.value()).toBe(false);
  });

  describe('accessibility', () => {
    const box = (): HTMLElement => fixture.nativeElement.querySelector('[role="checkbox"]');
    const press = (key: string): KeyboardEvent => {
      const event: KeyboardEvent = new KeyboardEvent('keydown', {
        key,
        bubbles: true,
        cancelable: true,
      });
      box().dispatchEvent(event);
      fixture.detectChanges();
      return event;
    };

    beforeEach(() => {
      fixture.componentRef.setInput('label', 'Accepter les CGU');
      fixture.detectChanges();
    });

    it('should be named by its label', () => {
      const ids: string[] = (box().getAttribute('aria-labelledby') ?? '').split(' ');
      const root: HTMLElement = fixture.nativeElement;
      const name: string = ids
        .map((id: string): string => root.querySelector(`#${id}`)?.textContent ?? '')
        .join(' ')
        .trim();

      expect(name).toBe('Accepter les CGU');
      expect(box().getAttribute('aria-checked')).toBe('false');
    });

    it('should give each instance its own id', () => {
      const other: ComponentFixture<CheckBoxComponent> = TestBed.createComponent(CheckBoxComponent);
      other.detectChanges();

      expect(box().id).toBeTruthy();
      expect(box().id).not.toBe(other.nativeElement.querySelector('[role="checkbox"]').id);
    });

    it('should expose a single tab stop', () => {
      const root: HTMLElement = fixture.nativeElement;
      const tabbable: Element[] = Array.from(root.querySelectorAll('[tabindex="0"]'));

      expect(tabbable).toEqual([box()]);
    });

    it('should toggle with space without scrolling the page', () => {
      const event: KeyboardEvent = press(' ');

      expect(event.defaultPrevented).toBeTrue();
      expect(component.value()).toBeTrue();
      expect(box().getAttribute('aria-checked')).toBe('true');
    });

    it('should ignore enter', () => {
      press('Enter');

      expect(component.value()).toBeFalse();
    });

    it('should report the indeterminate state as mixed', () => {
      fixture.componentRef.setInput('indeterminate', true);
      fixture.detectChanges();

      expect(box().getAttribute('aria-checked')).toBe('mixed');
    });

    it('should leave the tab order and stay unchanged when disabled', () => {
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();

      box().click();
      press(' ');

      expect(box().getAttribute('tabindex')).toBe('-1');
      expect(box().getAttribute('aria-disabled')).toBe('true');
      expect(component.value()).toBeFalse();
    });

    it('should honour the disabled state set by the form', () => {
      component.setDisabledState(true);
      fixture.detectChanges();

      box().click();

      expect(box().getAttribute('aria-disabled')).toBe('true');
      expect(component.value()).toBeFalse();
    });

    it('should use the aria label when no visible label is given', () => {
      fixture.componentRef.setInput('label', '');
      fixture.componentRef.setInput('ariaLabel', 'Sélectionner la ligne');
      fixture.detectChanges();

      expect(box().getAttribute('aria-label')).toBe('Sélectionner la ligne');
      expect(box().hasAttribute('aria-labelledby')).toBeFalse();
    });
  });
});
