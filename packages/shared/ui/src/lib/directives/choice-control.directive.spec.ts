import { Component, signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChoiceRole } from '../models/choice-role.type';
import { ChoiceControlDirective } from './choice-control.directive';

@Component({
  imports: [ChoiceControlDirective],
  template: `
    <div
      [uiChoiceControl]="role()"
      [checked]="checked()"
      [disabled]="disabled()"
      (click)="clicks.set(clicks() + 1)"
    >
      Option
    </div>
  `,
})
class ChoiceControlHostComponent {
  public readonly role: WritableSignal<ChoiceRole> = signal<ChoiceRole>('radio');
  public readonly checked: WritableSignal<boolean> = signal<boolean>(false);
  public readonly disabled: WritableSignal<boolean> = signal<boolean>(false);
  public readonly clicks: WritableSignal<number> = signal<number>(0);
}

describe('ChoiceControlDirective', () => {
  let fixture: ComponentFixture<ChoiceControlHostComponent>;
  let host: ChoiceControlHostComponent;

  const control = (): HTMLElement => fixture.nativeElement.querySelector('div');
  const press = (key: string): KeyboardEvent => {
    const event: KeyboardEvent = new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      cancelable: true,
    });
    control().dispatchEvent(event);
    fixture.detectChanges();
    return event;
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChoiceControlHostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ChoiceControlHostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should expose the role, the checked state and a tab stop outside a group', () => {
    host.checked.set(true);
    fixture.detectChanges();

    expect(control().getAttribute('role')).toBe('radio');
    expect(control().getAttribute('aria-checked')).toBe('true');
    expect(control().getAttribute('tabindex')).toBe('0');
  });

  it('should not expose a checked state for a button', () => {
    host.role.set('button');
    fixture.detectChanges();

    expect(control().getAttribute('role')).toBe('button');
    expect(control().hasAttribute('aria-checked')).toBeFalse();
  });

  it('should activate the control with space and enter', () => {
    expect(press(' ').defaultPrevented).toBeTrue();
    press('Enter');

    expect(host.clicks()).toBe(2);
  });

  it('should not activate a disabled control', () => {
    host.disabled.set(true);
    fixture.detectChanges();

    press(' ');

    expect(host.clicks()).toBe(0);
    expect(control().getAttribute('aria-disabled')).toBe('true');
    expect(control().getAttribute('tabindex')).toBe('-1');
  });
});
