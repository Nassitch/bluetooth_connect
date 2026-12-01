import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OverlayService } from '../../services/overlay.service';
import { DialogComponent } from './dialog.component';

describe('DialogComponent', () => {
  let component: DialogComponent;
  let fixture: ComponentFixture<DialogComponent>;

  const overlay = (): HTMLElement => fixture.nativeElement.querySelector('.dialog-overlay');
  const container = (): HTMLElement => fixture.nativeElement.querySelector('.dialog-container');

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DialogComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    component.hide();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should stay a centered window with a blurred backdrop by default', async () => {
    component.show();
    await fixture.whenStable();

    expect(overlay().classList).toContain('backdrop-blur-sm');
    expect(overlay().classList).not.toContain('max-md:backdrop-filter-none');
    expect(container().classList).not.toContain('max-md:h-dvh');
  });

  it('should fill the screen without blurring the hidden backdrop on mobile when asked', async () => {
    fixture.componentRef.setInput('fullscreenOnMobile', true);
    component.show();
    await fixture.whenStable();

    expect(overlay().classList).toContain('max-md:p-0');
    expect(overlay().classList).toContain('max-md:backdrop-filter-none');
    expect(container().classList).toContain('max-md:h-dvh');
    expect(container().classList).toContain('max-md:rounded-none');
  });

  it('should escape a transformed ancestor by moving to the body when shown', async () => {
    const transformed: HTMLDivElement = document.createElement('div');
    transformed.style.transform = 'translateX(0)';
    document.body.appendChild(transformed);
    transformed.appendChild(fixture.nativeElement);

    component.show();
    await fixture.whenStable();

    expect(fixture.nativeElement.parentElement).toBe(document.body);
    expect(overlay()).toBeTruthy();
    transformed.remove();
  });

  it('should take the focus when shown and give it back to the opener when hidden', async () => {
    const opener: HTMLButtonElement = document.body.appendChild(document.createElement('button'));
    opener.focus();

    component.show();
    await fixture.whenStable();
    expect(document.activeElement).toBe(container());

    component.hide();
    expect(document.activeElement).toBe(opener);
    opener.remove();
  });

  it('should offer a labelled close button and be named by its title', async () => {
    let closedCount: number = 0;
    component.closed.subscribe((): number => closedCount++);
    fixture.componentRef.setInput('title', 'Mes documents');
    component.show();
    await fixture.whenStable();

    const dialog: HTMLElement | null = fixture.nativeElement.querySelector('[role="dialog"]');
    const title: HTMLElement | null = document.getElementById(
      dialog?.getAttribute('aria-labelledby') ?? ''
    );
    const close: HTMLButtonElement | null =
      fixture.nativeElement.querySelector('button[aria-label="Fermer"]');
    expect(title?.textContent).toContain('Mes documents');

    close?.click();
    expect(closedCount).toBe(1);
  });

  it('should ignore escape while another overlay is opened above it', async () => {
    const overlayService: OverlayService = TestBed.inject(OverlayService);
    const viewer: HTMLElement = document.createElement('div');
    let closedCount: number = 0;
    component.closed.subscribe((): number => closedCount++);
    component.show();
    await fixture.whenStable();
    overlayService.open(viewer);

    overlay().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(closedCount).toBe(0);

    overlayService.dispose(viewer);
    overlay().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(closedCount).toBe(1);
  });

  it('should keep the body scroll locked while another overlay stays opened', async () => {
    const overlayService: OverlayService = TestBed.inject(OverlayService);
    const viewer: HTMLElement = document.createElement('div');
    component.show();
    await fixture.whenStable();
    overlayService.open(viewer);

    overlayService.dispose(viewer);
    expect(document.body.style.overflow).toBe('hidden');

    component.hide();
    expect(document.body.style.overflow).toBe('');
  });
});
