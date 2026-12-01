import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FilterChoiceCardComponent } from './filter-choice-card.component';

describe('FilterChoiceCardComponent', () => {
  let fixture: ComponentFixture<FilterChoiceCardComponent>;

  const radios = (): HTMLElement[] =>
    Array.from(fixture.nativeElement.querySelectorAll('[role="radio"]'));

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FilterChoiceCardComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(FilterChoiceCardComponent);
    fixture.componentRef.setInput('title', 'Profil');
    fixture.componentRef.setInput('options', [
      { label: 'Tous', value: 'all' },
      { label: 'Pro', value: 'business' },
    ]);
    fixture.detectChanges();
  });

  it('should render one radio button per option', () => {
    expect(radios().length).toBe(2);
    expect(fixture.nativeElement.querySelector('[role="option"]')).toBeNull();
  });

  it('should check the selected option', () => {
    fixture.componentRef.setInput('value', 'business');
    fixture.detectChanges();

    expect(radios()[1].getAttribute('aria-checked')).toBe('true');
    expect(radios()[0].getAttribute('aria-checked')).toBe('false');
  });

  it('should emit the clicked option', () => {
    let selected: string = '';
    fixture.componentInstance.selected.subscribe((value: string): void => {
      selected = value;
    });

    radios()[1].click();

    expect(selected).toBe('business');
  });

  it('should render the radio dots as decoration only', () => {
    expect(fixture.nativeElement.querySelector('button')).toBeNull();
    expect(fixture.nativeElement.querySelectorAll('ui-radio [aria-hidden="true"]').length).toBe(2);
  });

  it('should keep a single tab stop on the selected option', () => {
    fixture.componentRef.setInput('value', 'business');
    fixture.detectChanges();

    expect(radios().map((radio: HTMLElement): string | null => radio.getAttribute('tabindex'))).toEqual([
      '-1',
      '0',
    ]);
  });

  it('should select the next option with the arrows', () => {
    let selected: string = '';
    fixture.componentInstance.selected.subscribe((value: string): void => {
      selected = value;
    });

    radios()[0].dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true })
    );

    expect(selected).toBe('business');
    expect(document.activeElement).toBe(radios()[1]);
  });
});
