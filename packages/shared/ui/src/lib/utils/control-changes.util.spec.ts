import { Component, Signal, signal, WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AbstractControl, FormControl } from '@angular/forms';
import { controlChanges } from './control-changes.util';

@Component({ template: '' })
class ControlChangesHostComponent {
  public readonly control: WritableSignal<AbstractControl | null> = signal<AbstractControl | null>(
    null
  );
  public readonly changes: Signal<number> = controlChanges(this.control);
}

describe('controlChanges', () => {
  it('should tick on every event of the current control', () => {
    const host: ControlChangesHostComponent =
      TestBed.createComponent(ControlChangesHostComponent).componentInstance;
    const control: FormControl<string | null> = new FormControl('');
    TestBed.tick();
    const initial: number = host.changes();

    host.control.set(control);
    TestBed.tick();
    const attached: number = host.changes();

    control.markAsTouched();
    TestBed.tick();

    expect(attached).toBeGreaterThan(initial);
    expect(host.changes()).toBeGreaterThan(attached);
  });
});
