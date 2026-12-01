import { Signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { AbstractControl, ControlEvent } from '@angular/forms';
import { map, Observable, of, startWith, switchMap } from 'rxjs';

export function controlChanges(control: Signal<AbstractControl | null>): Signal<number> {
  return toSignal(
    toObservable(control).pipe(
      switchMap(
        (current: AbstractControl | null): Observable<ControlEvent | null> =>
          current ? current.events.pipe(startWith(null)) : of(null)
      ),
      map((_event: ControlEvent | null, index: number): number => index + 1)
    ),
    { initialValue: 0 }
  );
}
