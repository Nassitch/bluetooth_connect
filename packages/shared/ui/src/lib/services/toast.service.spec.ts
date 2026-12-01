import { fakeAsync, TestBed, tick } from '@angular/core/testing';

import { ToastService } from './toast.service';
import { TOAST_ALERT_DURATION_MS, TOAST_DURATION_MS } from '../constants/toast.constant';
import { ToastType } from '../models/toast.interface';

describe('ToastService', () => {
  let service: ToastService;

  const first = (): ToastType => service.toasts()[0];

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ToastService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should keep errors longer than confirmations', () => {
    service.success('Saved');
    service.error('Failed');

    expect(service.toasts().map((toast: ToastType): number => toast.duration)).toEqual([
      TOAST_DURATION_MS,
      TOAST_ALERT_DURATION_MS,
    ]);
  });

  it('should accept a numeric duration or an options object', () => {
    service.info('A', 1000);
    service.info('B', { duration: 0, html: true });

    expect(service.toasts()[0].duration).toBe(1000);
    expect(service.toasts()[1].duration).toBe(0);
    expect(service.toasts()[1].html).toBeTrue();
  });

  it('should render messages as text by default', () => {
    service.success('Hello <strong>Ana</strong>');

    expect(first().html).toBeFalse();
    expect(first().segments).toEqual([
      { text: 'Hello ', strong: false },
      { text: 'Ana', strong: true },
    ]);
  });

  it('should give each toast its own id', () => {
    service.info('A');
    service.info('B');

    expect(service.toasts()[0].id).not.toBe(service.toasts()[1].id);
  });

  it('should dismiss a toast once its duration is over', fakeAsync(() => {
    service.success('Saved');

    tick(TOAST_DURATION_MS - 1);
    expect(service.toasts().length).toBe(1);

    tick(1);
    expect(service.toasts().length).toBe(0);
  }));

  it('should keep a toast while paused and finish the remaining time on resume', fakeAsync(() => {
    service.success('Saved');
    tick(TOAST_DURATION_MS / 2);

    service.pause(first().id);
    tick(TOAST_DURATION_MS);
    expect(service.toasts().length).toBe(1);

    service.resume(first().id);
    tick(TOAST_DURATION_MS / 2);
    expect(service.toasts().length).toBe(0);
  }));

  it('should dismiss a toast on demand', fakeAsync(() => {
    service.error('Failed');

    service.dismiss(first().id);

    expect(service.toasts().length).toBe(0);
    tick(TOAST_ALERT_DURATION_MS);
  }));

  it('should flag warnings and errors as alerts', () => {
    service.warning('Careful');
    service.info('Note');

    expect(service.isAlert(service.toasts()[0])).toBeTrue();
    expect(service.isAlert(service.toasts()[1])).toBeFalse();
  });
});
