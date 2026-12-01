import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ToastComponent } from './toast.component';
import { ToastService } from '../../services/toast.service';

describe('ToastComponent', () => {
  let component: ToastComponent;
  let fixture: ComponentFixture<ToastComponent>;
  let service: ToastService;

  const root = (): HTMLElement => fixture.nativeElement;
  const region = (role: string): HTMLElement => root().querySelector(`[role="${role}"]`) as HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ToastComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ToastComponent);
    component = fixture.componentInstance;
    service = TestBed.inject(ToastService);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render both live regions before any toast', () => {
    expect(region('status').getAttribute('aria-live')).toBe('polite');
    expect(region('alert').getAttribute('aria-live')).toBe('assertive');
  });

  it('should announce confirmations politely and errors as alerts', () => {
    service.success('Saved', 0);
    service.error('Failed', 0);
    fixture.detectChanges();

    expect(region('status').textContent).toContain('Saved');
    expect(region('status').textContent).not.toContain('Failed');
    expect(region('alert').textContent).toContain('Failed');
  });

  it('should show the message as text', () => {
    service.error('Upload of "<img src=x>" failed for <strong>plan.pdf</strong>', 0);
    fixture.detectChanges();

    expect(root().querySelector('img')).toBeNull();
    expect(region('alert').textContent).toContain('<img src=x>');
    expect(region('alert').querySelector('strong')?.textContent).toBe('plan.pdf');
  });

  it('should only inject markup when asked to', () => {
    service.info('See <a href="/guide">the guide</a>', { duration: 0, html: true });
    fixture.detectChanges();

    expect(region('status').querySelector('a')).not.toBeNull();
  });

  it('should close a toast with its labelled button', () => {
    service.info('Note', 0);
    fixture.detectChanges();

    const close: HTMLButtonElement = region('status').querySelector('button') as HTMLButtonElement;
    expect(close.getAttribute('aria-label')).toBe('Fermer');

    close.click();
    fixture.detectChanges();

    expect(service.toasts().length).toBe(0);
  });

  it('should pause the timer while hovered', () => {
    service.info('Note');
    fixture.detectChanges();
    const pause: jasmine.Spy = spyOn(service, 'pause');
    const resume: jasmine.Spy = spyOn(service, 'resume');
    const toast: HTMLElement = region('status').querySelector('.toast') as HTMLElement;

    toast.dispatchEvent(new MouseEvent('mouseenter'));
    toast.dispatchEvent(new MouseEvent('mouseleave'));

    expect(pause).toHaveBeenCalledWith(service.toasts()[0].id);
    expect(resume).toHaveBeenCalledWith(service.toasts()[0].id);
  });
});
