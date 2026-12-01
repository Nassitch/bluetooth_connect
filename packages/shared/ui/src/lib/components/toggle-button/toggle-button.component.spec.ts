import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ToggleButtonComponent } from './toggle-button.component';
import { TOGGLE_BUTTON_TONES } from './toggle-button.constants';
import { ToggleOption } from '../../models/toggle-option.interface';

const OPTIONS: ToggleOption[] = [
  { label: 'First', value: 'first' },
  { label: 'Second', value: 'second' },
];

describe('ToggleButtonComponent', () => {
  let component: ToggleButtonComponent;
  let fixture: ComponentFixture<ToggleButtonComponent>;

  const listClass = (): string =>
    (fixture.nativeElement as HTMLElement).querySelector('[role="radiogroup"]')?.className ?? '';
  const radios = (): HTMLButtonElement[] =>
    Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('[role="radio"]'));

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ToggleButtonComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ToggleButtonComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('options', OPTIONS);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should use the primary tone by default for the pill variant', () => {
    expect(listClass()).toContain(TOGGLE_BUTTON_TONES.primary.list);
  });

  it('should use the neutral tone by default for the segmented variant', () => {
    fixture.componentRef.setInput('variant', 'segmented');
    fixture.detectChanges();

    expect(listClass()).toContain(TOGGLE_BUTTON_TONES.neutral.list);
  });

  it('should apply the requested tone regardless of the variant', () => {
    fixture.componentRef.setInput('tone', 'neutral');
    fixture.detectChanges();

    expect(listClass()).toContain(TOGGLE_BUTTON_TONES.neutral.list);
    expect(listClass()).not.toContain(TOGGLE_BUTTON_TONES.primary.list);
  });

  it('should expose a named radio group with the selected option checked', () => {
    fixture.componentRef.setInput('ariaLabel', 'Type de compte');
    fixture.detectChanges();

    const group: HTMLElement = (fixture.nativeElement as HTMLElement).querySelector(
      '[role="radiogroup"]'
    ) as HTMLElement;
    expect(group.getAttribute('aria-label')).toBe('Type de compte');
    expect(radios().map((radio: HTMLButtonElement): string | null => radio.getAttribute('aria-checked'))).toEqual([
      'true',
      'false',
    ]);
    expect((fixture.nativeElement as HTMLElement).querySelector('[role="tab"]')).toBeNull();
  });

  it('should keep a single tab stop on the selected option', () => {
    expect(radios().map((radio: HTMLButtonElement): string | null => radio.getAttribute('tabindex'))).toEqual([
      '0',
      '-1',
    ]);
  });

  it('should select the next option with the arrows', () => {
    const selected: (string | number | boolean)[] = [];
    component.selectionChange.subscribe((value: string | number | boolean): void => {
      selected.push(value);
    });

    radios()[0].dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true })
    );
    fixture.detectChanges();

    expect(selected).toEqual(['second']);
    expect(document.activeElement).toBe(radios()[1]);
    expect(radios()[1].getAttribute('tabindex')).toBe('0');
  });

  it('should honour the disabled state set by the form', () => {
    component.setDisabledState(true);
    fixture.detectChanges();

    radios()[1].click();
    fixture.detectChanges();

    expect(radios()[1].getAttribute('aria-checked')).toBe('false');
    expect(radios().every((radio: HTMLButtonElement): boolean => radio.getAttribute('tabindex') === '-1')).toBeTrue();
  });
});
