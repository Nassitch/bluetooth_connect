import {
  Component,
  forwardRef,
  signal,
  WritableSignal,
  viewChild,
  ElementRef,
  AfterViewInit,
  InputSignal,
  input,
  Signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'ui-pin',
  imports: [],
  templateUrl: './pin.component.html',
  styleUrl: './pin.component.css',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef((): typeof PinComponent => PinComponent),
      multi: true,
    },
  ],
})
export class PinComponent implements ControlValueAccessor, AfterViewInit {
  public id: InputSignal<string> = input<string>('pin-input');
  public theme: InputSignal<'light' | 'dark'> = input<'light' | 'dark'>('light');

  private readonly input0: Signal<ElementRef<HTMLInputElement> | undefined> =
    viewChild<ElementRef<HTMLInputElement>>('input0');
  private readonly input1: Signal<ElementRef<HTMLInputElement> | undefined> =
    viewChild<ElementRef<HTMLInputElement>>('input1');
  private readonly input2: Signal<ElementRef<HTMLInputElement> | undefined> =
    viewChild<ElementRef<HTMLInputElement>>('input2');
  private readonly input3: Signal<ElementRef<HTMLInputElement> | undefined> =
    viewChild<ElementRef<HTMLInputElement>>('input3');
  private readonly input4: Signal<ElementRef<HTMLInputElement> | undefined> =
    viewChild<ElementRef<HTMLInputElement>>('input4');
  private readonly input5: Signal<ElementRef<HTMLInputElement> | undefined> =
    viewChild<ElementRef<HTMLInputElement>>('input5');

  protected readonly values: WritableSignal<string[]> = signal<string[]>(['', '', '', '', '', '']);
  protected readonly isDisabled: WritableSignal<boolean> = signal<boolean>(false);

  private onChange: (_value: string) => void = (): void => undefined;
  private onTouched: () => void = (): void => undefined;

  ngAfterViewInit(): void {
    this.input0()?.nativeElement.focus();
  }

  protected onInput(index: number, event: Event): void {
    const target = event.target as HTMLInputElement;
    const value: string = target.value.replace(/\D/g, '');

    if (value.length > 1) {
      this.handlePaste(value, index);
      return;
    }

    const currentValues: string[] = this.values();
    currentValues[index] = value;
    this.values.set([...currentValues]);

    if (value && index < 5) {
      this.focusNext(index + 1);
    }

    this.emitValue();
  }

  protected onPaste(index: number, event: ClipboardEvent): void {
    event.preventDefault();
    const clipboardData: string = event.clipboardData?.getData('text') || '';
    const digits: string = clipboardData.replace(/\D/g, '');

    if (digits.length > 0) {
      this.handlePaste(digits, index);
    }
  }

  protected onKeyDown(index: number, event: KeyboardEvent): void {
    if (event.key === 'Backspace' && !this.values()[index] && index > 0) {
      this.focusPrevious(index - 1);
      const currentValues: string[] = this.values();
      currentValues[index - 1] = '';
      this.values.set([...currentValues]);
      this.emitValue();
    }

    if (event.key === 'ArrowLeft' && index > 0) {
      this.focusPrevious(index - 1);
    }

    if (event.key === 'ArrowRight' && index < 5) {
      this.focusNext(index + 1);
    }
  }

  private handlePaste(pastedValue: string, _startIndex: number): void {
    const digits: string[] = pastedValue.slice(0, 6).split('');
    const newValues: string[] = ['', '', '', '', '', ''];

    digits.forEach((digit: string, i: number): void => {
      if (i < 6) {
        newValues[i] = digit;
      }
    });

    this.values.set(newValues);

    const inputs: (Signal<ElementRef<HTMLInputElement> | undefined> | null)[] = [
      this.input0,
      this.input1,
      this.input2,
      this.input3,
      this.input4,
      this.input5,
    ];

    inputs.forEach((input, i: number): void => {
      const ref = input?.();
      if (ref?.nativeElement) {
        ref.nativeElement.value = newValues[i];
      }
    });

    const lastDigitIndex: number = Math.min(digits.length - 1, 5);
    const lastInput = inputs[lastDigitIndex]?.();
    if (lastDigitIndex >= 0 && lastInput?.nativeElement) {
      lastInput.nativeElement.focus();
    }

    this.emitValue();
  }

  private focusNext(index: number): void {
    const inputs = [this.input0, this.input1, this.input2, this.input3, this.input4, this.input5];

    const input = inputs[index]?.();
    if (input?.nativeElement) {
      input.nativeElement.focus();
    }
  }

  private focusPrevious(index: number): void {
    const inputs = [this.input0, this.input1, this.input2, this.input3, this.input4, this.input5];

    const input = inputs[index]?.();
    if (input?.nativeElement) {
      input.nativeElement.focus();
    }
  }

  private emitValue(): void {
    const fullValue: string = this.values().join('');
    this.onChange(fullValue);
  }

  writeValue(value: string): void {
    if (value) {
      const digits: string[] = value.padEnd(6, '').slice(0, 6).split('');
      this.values.set(digits);
    } else {
      this.values.set(['', '', '', '', '', '']);
    }
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.isDisabled.set(isDisabled);
  }

  protected onBlur(): void {
    this.onTouched();
  }
}
