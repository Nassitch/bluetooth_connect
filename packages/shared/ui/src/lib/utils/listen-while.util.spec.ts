import { Injector, runInInjectionContext, signal, WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { listenWhile } from './listen-while.util';

describe('listenWhile', () => {
  let active: WritableSignal<boolean>;
  let target: EventTarget;
  let calls: number;

  const emit = (): void => {
    target.dispatchEvent(new Event('ping'));
  };

  beforeEach(() => {
    active = signal<boolean>(false);
    target = new EventTarget();
    calls = 0;
    runInInjectionContext(TestBed.inject(Injector), (): void => {
      listenWhile(active, (): EventTarget => target, { ping: (): number => calls++ });
    });
    TestBed.tick();
  });

  it('should not listen while inactive', () => {
    emit();

    expect(calls).toBe(0);
  });

  it('should listen while active and stop once inactive again', () => {
    active.set(true);
    TestBed.tick();
    emit();

    active.set(false);
    TestBed.tick();
    emit();

    expect(calls).toBe(1);
  });
});
