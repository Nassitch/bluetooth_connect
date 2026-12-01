import { ComponentFixture, TestBed } from '@angular/core/testing';
import { settleClosingOverlay } from '../../testing/overlay.fixture';
import { ImageViewerComponent } from './image-viewer.component';

describe('ImageViewerComponent', () => {
  let fixture: ComponentFixture<ImageViewerComponent>;
  let navigated: number[];
  let closedCount: number;

  const query = (selector: string): HTMLElement | null =>
    document.body.querySelector<HTMLElement>(selector);

  const click = (selector: string): void => {
    query(`${selector} button`)?.click();
    fixture.detectChanges();
  };

  const closeAnimations = (): Promise<void> =>
    settleClosingOverlay(fixture, query('[role="dialog"]'));

  const swipe = (
    fromX: number,
    toX: number,
    pointerType: string = 'touch',
    deltaY: number = 0
  ): void => {
    const overlay: HTMLElement | null = query('[role="dialog"]');
    const init: PointerEventInit = { pointerId: 1, pointerType, isPrimary: true, clientY: 100 };
    overlay?.dispatchEvent(new PointerEvent('pointerdown', { ...init, clientX: fromX }));
    overlay?.dispatchEvent(
      new PointerEvent('pointerup', { ...init, clientX: toX, clientY: 100 + deltaY })
    );
  };

  beforeEach(async () => {
    navigated = [];
    closedCount = 0;
    await TestBed.configureTestingModule({ imports: [ImageViewerComponent] }).compileComponents();

    fixture = TestBed.createComponent(ImageViewerComponent);
    fixture.componentRef.setInput('file', {
      originalName: 'facade.webp',
      mimetype: 'image/webp',
      size: 2048,
    });
    fixture.componentRef.setInput('url', 'blob:facade');
    fixture.componentRef.setInput('index', 1);
    fixture.componentRef.setInput('count', 3);
    fixture.componentInstance.navigate.subscribe((index: number): number =>
      navigated.push(index)
    );
    fixture.componentInstance.closed.subscribe((): number => closedCount++);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => fixture.destroy());

  it('should render the image with its details in a banner', () => {
    expect(query('img')?.getAttribute('src')).toBe('blob:facade');
    expect(query('figcaption')?.textContent).toContain('facade.webp');
    expect(query('figcaption')?.textContent).toContain('2 / 3');
  });

  it('should be attached to the body', () => {
    expect(fixture.nativeElement.parentElement).toBe(document.body);
  });

  it('should lock the body scroll and restore it once destroyed', () => {
    expect(document.body.style.overflow).toBe('hidden');

    fixture.destroy();

    expect(document.body.style.overflow).toBe('');
  });

  it('should take the focus once rendered', async () => {
    await fixture.whenStable();

    expect(document.activeElement).toBe(query('[role="dialog"]'));
  });

  it('should request the previous and next images from the chevrons', () => {
    click('.image-viewer-previous');
    click('.image-viewer-next');

    expect(navigated).toEqual([0, 2]);
  });

  it('should navigate with the arrow keys', () => {
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));

    expect(navigated).toEqual([0, 2]);
  });

  it('should not navigate beyond the first and last images', () => {
    fixture.componentRef.setInput('index', 0);
    fixture.detectChanges();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
    fixture.componentRef.setInput('index', 2);
    fixture.detectChanges();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));

    expect(navigated).toEqual([]);
  });

  it('should fall back to the file name for the alternative text', () => {
    expect(query('img')?.getAttribute('alt')).toBe('facade.webp');
  });

  describe('image transition', () => {
    const show = async (url: string, index: number): Promise<void> => {
      fixture.componentRef.setInput('url', url);
      fixture.componentRef.setInput('index', index);
      fixture.detectChanges();
      await fixture.whenStable();
    };

    it('should not slide the first image in', () => {
      expect(query('img')?.classList).not.toContain('image-viewer-enter');
      expect(query('img.image-viewer-leave')).toBeNull();
    });

    it('should slide the previous image out and the next one in from the right', async () => {
      await show('blob:garden', 2);

      expect(query('img.image-viewer-leave')?.getAttribute('src')).toBe('blob:facade');
      expect(query('img.image-viewer-enter')?.getAttribute('src')).toBe('blob:garden');
      expect(query('figure')?.style.getPropertyValue('--slide-direction')).toBe('1');
    });

    it('should slide from the left when going back', async () => {
      await show('blob:street', 0);

      expect(query('figure')?.style.getPropertyValue('--slide-direction')).toBe('-1');
    });

    it('should only slide the new image in when it was still loading', async () => {
      fixture.componentRef.setInput('url', undefined);
      fixture.componentRef.setInput('index', 2);
      fixture.detectChanges();
      await show('blob:garden', 2);

      expect(query('img.image-viewer-leave')).toBeNull();
      expect(query('img.image-viewer-enter')?.getAttribute('src')).toBe('blob:garden');
    });
  });

  it('should hide the chevrons when there is a single image', () => {
    fixture.componentRef.setInput('count', 1);
    fixture.detectChanges();

    expect(query('.image-viewer-previous')).toBeNull();
    expect(query('.image-viewer-next')).toBeNull();
  });

  it('should neither navigate nor close when a disabled chevron is clicked', () => {
    fixture.componentRef.setInput('index', 0);
    fixture.detectChanges();

    query('.image-viewer-previous')?.click();
    fixture.detectChanges();

    expect(navigated).toEqual([]);
    expect(query('[role="dialog"]')?.classList).not.toContain('closing');
  });

  it('should emit closed only once the closing animation has settled', async () => {
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();

    expect(query('[role="dialog"]')?.classList).toContain('closing');
    expect(closedCount).toBe(0);

    await closeAnimations();

    expect(closedCount).toBe(1);
  });

  it('should close once from the backdrop and the close button', async () => {
    query('[role="dialog"]')?.click();
    click('.absolute.top-4');
    await closeAnimations();

    expect(closedCount).toBe(1);
  });

  it('should navigate with a horizontal touch swipe without closing', () => {
    swipe(200, 80);
    query('[role="dialog"]')?.click();
    swipe(80, 200);

    expect(navigated).toEqual([2, 0]);
    expect(query('[role="dialog"]')?.classList).not.toContain('closing');
  });

  it('should ignore short, vertical and mouse swipes', () => {
    swipe(200, 180);
    swipe(200, 80, 'touch', 120);
    swipe(200, 80, 'mouse');

    expect(navigated).toEqual([]);
  });

  it('should show a spinner while the image is loading', () => {
    fixture.componentRef.setInput('url', undefined);
    fixture.componentRef.setInput('loading', true);
    fixture.detectChanges();

    expect(query('img')).toBeNull();
    expect(query('ui-spinner')).not.toBeNull();
  });
});
