import { Component, signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChoiceCardComponent } from '../components/choice-card/choice-card.component';
import { RadioGroupDirective } from './radio-group.directive';

@Component({
  imports: [ChoiceCardComponent, RadioGroupDirective],
  template: `
    <div uiRadioGroup aria-label="Thème">
      @for (option of options; track option) {
        <ui-choice-card
          [label]="option"
          [value]="option"
          [checked]="value() === option"
          [disabled]="option === disabledOption()"
          (selected)="value.set($event)"
        />
      }
    </div>
  `,
})
class RadioGroupHostComponent {
  public readonly options: string[] = ['light', 'dark', 'auto'];
  public readonly value: WritableSignal<string | null> = signal<string | null>(null);
  public readonly disabledOption: WritableSignal<string | null> = signal<string | null>(null);
}

describe('RadioGroupDirective', () => {
  let fixture: ComponentFixture<RadioGroupHostComponent>;
  let host: RadioGroupHostComponent;

  const radios = (): HTMLElement[] =>
    Array.from(fixture.nativeElement.querySelectorAll('[role="radio"]'));
  const tabStops = (): HTMLElement[] =>
    radios().filter((radio: HTMLElement): boolean => radio.getAttribute('tabindex') === '0');
  const press = (target: HTMLElement, key: string): KeyboardEvent => {
    const event: KeyboardEvent = new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      cancelable: true,
    });
    target.dispatchEvent(event);
    fixture.detectChanges();
    return event;
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RadioGroupHostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RadioGroupHostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should expose the group role', () => {
    expect(fixture.nativeElement.querySelector('[role="radiogroup"]')).not.toBeNull();
  });

  it('should keep a single tab stop on the first option when nothing is checked', () => {
    expect(tabStops()).toEqual([radios()[0]]);
  });

  it('should move the tab stop to the checked option', () => {
    host.value.set('auto');
    fixture.detectChanges();

    expect(tabStops()).toEqual([radios()[2]]);
  });

  it('should focus and check the next option with the arrows', () => {
    radios()[0].focus();

    expect(press(radios()[0], 'ArrowDown').defaultPrevented).toBeTrue();
    expect(host.value()).toBe('dark');
    expect(document.activeElement).toBe(radios()[1]);

    press(radios()[1], 'ArrowRight');
    expect(host.value()).toBe('auto');
    expect(tabStops()).toEqual([radios()[2]]);
  });

  it('should wrap around and jump to the edges', () => {
    press(radios()[0], 'ArrowUp');
    expect(host.value()).toBe('auto');

    press(radios()[2], 'Home');
    expect(host.value()).toBe('light');

    press(radios()[0], 'End');
    expect(host.value()).toBe('auto');

    press(radios()[2], 'ArrowLeft');
    expect(host.value()).toBe('dark');
  });

  it('should skip disabled options', () => {
    host.disabledOption.set('dark');
    fixture.detectChanges();

    press(radios()[0], 'ArrowDown');

    expect(host.value()).toBe('auto');
    expect(radios()[1].getAttribute('tabindex')).toBe('-1');
  });

  it('should ignore keys other than the navigation keys', () => {
    expect(press(radios()[0], 'a').defaultPrevented).toBeFalse();
    expect(host.value()).toBeNull();
  });
});
