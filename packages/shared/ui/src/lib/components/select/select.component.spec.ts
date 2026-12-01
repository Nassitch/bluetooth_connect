import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelectComponent } from './select.component';

describe('SelectComponent', () => {
  let component: SelectComponent;
  let fixture: ComponentFixture<SelectComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SelectComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SelectComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('label', 'Type de projet');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('keyboard', () => {
    let changes: (string | null)[];

    const trigger = (): HTMLButtonElement =>
      fixture.nativeElement.querySelector('button[role="combobox"]') as HTMLButtonElement;
    const press = (target: HTMLElement, key: string): void => {
      target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
      fixture.detectChanges();
    };
    const activeOption = (): HTMLElement | null =>
      fixture.nativeElement.querySelector('[role="option"][data-active]');

    beforeEach(() => {
      changes = [];
      fixture.componentRef.setInput('options', ['Garage', 'Piscine', 'Véranda']);
      component.registerOnChange((value: string | null): number => changes.push(value));
      fixture.detectChanges();
    });

    it('should open on arrow down and point the active option to the trigger', () => {
      press(trigger(), 'ArrowDown');

      expect(fixture.nativeElement.querySelector('[role="listbox"]')).not.toBeNull();
      expect(trigger().getAttribute('aria-activedescendant')).toBe(activeOption()?.id ?? '');
      expect(activeOption()?.textContent).toContain('Garage');
    });

    it('should move with the arrows and select the active option with enter', () => {
      press(trigger(), 'ArrowDown');
      press(trigger(), 'ArrowDown');
      press(trigger(), 'End');
      press(trigger(), 'Enter');

      expect(changes).toEqual(['Véranda']);
      expect(fixture.nativeElement.querySelector('[role="listbox"]')).toBeNull();
    });

    it('should start from the selected option when reopened', () => {
      component.writeValue('Piscine');
      press(trigger(), 'ArrowDown');

      expect(activeOption()?.textContent).toContain('Piscine');
    });

    it('should close on escape without letting it reach a parent dialog', () => {
      let reachedParent: boolean = false;
      fixture.nativeElement.addEventListener('keydown', (): boolean => (reachedParent = true));
      press(trigger(), 'ArrowDown');
      reachedParent = false;

      press(trigger(), 'Escape');

      expect(fixture.nativeElement.querySelector('[role="listbox"]')).toBeNull();
      expect(reachedParent).toBeFalse();
    });
  });
});
