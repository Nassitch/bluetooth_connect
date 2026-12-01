import { TestBed } from '@angular/core/testing';

import { VisibilityObserverService } from './visibility-observer.service';

describe('VisibilityObserverService', () => {
  let service: VisibilityObserverService;
  let created: number;
  let callbacks: IntersectionObserverCallback[];
  let observed: Element[];
  let disconnected: number;

  const intersect = (index: number, target: Element): void => {
    const entry: IntersectionObserverEntry = { isIntersecting: true, target } as IntersectionObserverEntry;
    callbacks[index]([entry], {} as IntersectionObserver);
  };

  beforeEach(() => {
    created = 0;
    callbacks = [];
    observed = [];
    disconnected = 0;
    spyOn(window, 'IntersectionObserver').and.callFake(
      (callback: IntersectionObserverCallback): IntersectionObserver => {
        created += 1;
        callbacks.push(callback);
        return {
          observe: (element: Element): void => {
            observed.push(element);
          },
          unobserve: (): void => undefined,
          disconnect: (): void => {
            disconnected += 1;
          },
        } as unknown as IntersectionObserver;
      }
    );
    TestBed.configureTestingModule({});
    service = TestBed.inject(VisibilityObserverService);
  });

  it('should share one observer between elements with the same margin', () => {
    const first: HTMLDivElement = document.createElement('div');
    const second: HTMLDivElement = document.createElement('div');

    service.observeOnce(first, (): void => undefined);
    service.observeOnce(second, (): void => undefined);

    expect(created).toBe(1);
    expect(observed).toEqual([first, second]);
  });

  it('should notify an element once, then release the observer when nothing is left', () => {
    const element: HTMLDivElement = document.createElement('div');
    let visible: number = 0;
    service.observeOnce(element, (): void => {
      visible += 1;
    });

    intersect(0, element);
    intersect(0, element);

    expect(visible).toBe(1);
    expect(disconnected).toBe(1);
  });

  it('should stop watching when the returned cleanup runs', () => {
    const element: HTMLDivElement = document.createElement('div');
    let visible: boolean = false;
    const stop: () => void = service.observeOnce(element, (): void => {
      visible = true;
    });

    stop();
    intersect(0, element);

    expect(visible).toBeFalse();
  });

  it('should use a separate observer for another margin', () => {
    service.observeOnce(document.createElement('div'), (): void => undefined);
    service.observeOnce(document.createElement('div'), (): void => undefined, '0px 0px -25% 0px');

    expect(created).toBe(2);
  });
});
