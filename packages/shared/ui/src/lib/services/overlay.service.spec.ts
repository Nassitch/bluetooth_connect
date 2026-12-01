import { TestBed } from '@angular/core/testing';
import { OverlayService } from './overlay.service';

describe('OverlayService', () => {
  let service: OverlayService;
  let opener: HTMLButtonElement;
  let created: HTMLElement[];

  const createHost = (): HTMLElement => {
    const section: HTMLElement = document.body.appendChild(document.createElement('section'));
    const host: HTMLElement = section.appendChild(document.createElement('div'));
    host.innerHTML =
      '<div role="dialog" tabindex="-1"><button class="first">A</button><button class="last">B</button></div>';
    created.push(section, host);
    return host;
  };

  const pressTab = (shiftKey: boolean = false): void => {
    document.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Tab', shiftKey, bubbles: true, cancelable: true })
    );
  };

  beforeEach(() => {
    service = TestBed.inject(OverlayService);
    created = [];
    opener = document.body.appendChild(document.createElement('button'));
    opener.focus();
    document.body.style.overflow = 'scroll';
  });

  afterEach(() => {
    created.forEach((element: HTMLElement): void => {
      service.dispose(element);
      element.remove();
    });
    opener.remove();
    document.body.style.overflow = '';
  });

  it('should move the host to the body and remove it on dispose', () => {
    const host: HTMLElement = createHost();

    service.open(host);
    expect(host.parentElement).toBe(document.body);

    service.dispose(host);
    expect(host.isConnected).toBeFalse();
  });

  it('should lock the body scroll until the last overlay closes and restore the previous value', () => {
    const dialog: HTMLElement = createHost();
    const viewer: HTMLElement = createHost();

    service.open(dialog);
    service.open(viewer);
    service.close(viewer);
    expect(document.body.style.overflow).toBe('hidden');

    service.close(dialog);
    expect(document.body.style.overflow).toBe('scroll');
    service.dispose(dialog);
    service.dispose(viewer);
  });

  it('should only report the last opened overlay as topmost', () => {
    const dialog: HTMLElement = createHost();
    const viewer: HTMLElement = createHost();

    service.open(dialog);
    service.open(viewer);
    expect(service.isTopmost(viewer)).toBeTrue();
    expect(service.isTopmost(dialog)).toBeFalse();

    service.dispose(viewer);
    expect(service.isTopmost(dialog)).toBeTrue();
    service.dispose(dialog);
  });

  it('should focus the dialog after render and give the focus back to the opener on close', () => {
    const host: HTMLElement = createHost();

    service.open(host);
    TestBed.tick();
    expect(document.activeElement).toBe(host.querySelector('[role="dialog"]'));

    service.dispose(host);
    expect(document.activeElement).toBe(opener);
  });

  it('should keep the tab focus inside the topmost overlay', () => {
    const host: HTMLElement = createHost();
    const first: HTMLElement | null = host.querySelector<HTMLElement>('.first');
    const last: HTMLElement | null = host.querySelector<HTMLElement>('.last');
    service.open(host);

    last?.focus();
    pressTab();
    expect(document.activeElement).toBe(first);

    pressTab(true);
    expect(document.activeElement).toBe(last);

    opener.focus();
    pressTab();
    expect(document.activeElement).toBe(first);
    service.dispose(host);
  });

  it('should ignore a second open and a close of an unknown host', () => {
    const host: HTMLElement = createHost();

    service.open(host);
    service.open(host);
    service.close(createHost());
    service.close(host);

    expect(document.body.style.overflow).toBe('scroll');
    service.dispose(host);
  });
});
