import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DropdownComponent, DropdownOption } from './dropdown.component';

describe('DropdownComponent', () => {
  let component: DropdownComponent;
  let fixture: ComponentFixture<DropdownComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DropdownComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DropdownComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('menu', () => {
    let selected: string[];

    const trigger = (): HTMLButtonElement =>
      fixture.nativeElement.querySelector('button[aria-haspopup="menu"]') as HTMLButtonElement;
    const items = (): HTMLButtonElement[] =>
      Array.from(fixture.nativeElement.querySelectorAll('[role="menuitem"]'));
    const press = (target: HTMLElement, key: string): void => {
      target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
      fixture.detectChanges();
    };
    const open = async (): Promise<void> => {
      trigger().click();
      await fixture.whenStable();
    };

    beforeEach(() => {
      selected = [];
      fixture.componentRef.setInput('options', [
        { label: 'Voir', value: 'view' },
        { label: 'Archiver', value: 'archive', disabled: true },
        { label: 'Supprimer', value: 'remove' },
      ]);
      component.optionSelected.subscribe((option: DropdownOption): number =>
        selected.push(String(option.value))
      );
      fixture.detectChanges();
    });

    it('should expose a menu and focus its first item once opened', async () => {
      await open();

      expect(fixture.nativeElement.querySelector('[role="menu"]')).not.toBeNull();
      expect(trigger().getAttribute('aria-expanded')).toBe('true');
      expect(document.activeElement).toBe(items()[0]);
    });

    it('should move between enabled items with the arrows and wrap around', async () => {
      await open();

      press(items()[0], 'ArrowDown');
      expect(document.activeElement).toBe(items()[2]);

      press(items()[2], 'ArrowDown');
      expect(document.activeElement).toBe(items()[0]);

      press(items()[0], 'End');
      expect(document.activeElement).toBe(items()[2]);
    });

    it('should give the focus back to the trigger on escape and after a selection', async () => {
      await open();
      press(items()[0], 'Escape');
      expect(items().length).toBe(0);
      expect(document.activeElement).toBe(trigger());

      await open();
      items()[2].click();
      fixture.detectChanges();
      expect(selected).toEqual(['remove']);
      expect(document.activeElement).toBe(trigger());
    });

    it('should open from the keyboard on the last item with arrow up', async () => {
      press(trigger(), 'ArrowUp');
      await fixture.whenStable();

      expect(document.activeElement).toBe(items()[2]);
    });

    it('should only close on outside clicks and page scrolls while opened', async () => {
      await open();
      document.body.click();
      fixture.detectChanges();
      expect(items().length).toBe(0);

      await open();
      window.dispatchEvent(new Event('scroll'));
      fixture.detectChanges();
      expect(items().length).toBe(0);
    });
  });
});
