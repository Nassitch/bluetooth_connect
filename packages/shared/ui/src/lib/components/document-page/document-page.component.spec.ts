import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DocumentPageComponent } from './document-page.component';
import { PageViewport, PDFPageProxy, RenderTask, TextLayer } from '../../models/pdfjs.type';
import { PdfjsService } from '../../services/pdfjs.service';
import { DocumentRenderQueue } from '../../services/document-render-queue.service';
import {
  DOCUMENT_PAGE_RENDER_DELAY_MS,
  DOCUMENT_VIEWER_DESKTOP_MAX_CANVAS_PIXELS,
} from '../../constants/document-viewer.constant';

describe('DocumentPageComponent', () => {
  let fixture: ComponentFixture<DocumentPageComponent>;
  let component: DocumentPageComponent;
  let page: jasmine.SpyObj<PDFPageProxy>;
  let pdfjsService: jasmine.SpyObj<PdfjsService>;
  let renderQueue: jasmine.SpyObj<DocumentRenderQueue>;
  let textLayer: jasmine.SpyObj<TextLayer>;

  const host = (): HTMLElement => fixture.nativeElement;
  const canvas = (): HTMLCanvasElement => host().querySelector('canvas') as HTMLCanvasElement;
  const waitForRenderDelay = async (): Promise<void> => {
    await new Promise<void>((resolve: () => void): void => {
      setTimeout(resolve, DOCUMENT_PAGE_RENDER_DELAY_MS);
    });
    await fixture.whenStable();
  };

  beforeEach(async () => {
    page = jasmine.createSpyObj<PDFPageProxy>('PDFPageProxy', ['getViewport', 'render'], {
      pageNumber: 3,
    });
    page.getViewport.and.callFake(
      ({ scale }: { scale: number }): PageViewport =>
        ({ width: 600 * scale, height: 800 * scale, scale, userUnit: 1 }) as PageViewport
    );
    page.render.and.returnValue({
      promise: Promise.resolve(),
      cancel: (): void => {},
    } as unknown as RenderTask);
    textLayer = jasmine.createSpyObj<TextLayer>('TextLayer', ['update']);
    pdfjsService = jasmine.createSpyObj<PdfjsService>('PdfjsService', ['renderTextLayer']);
    pdfjsService.renderTextLayer.and.resolveTo(textLayer);
    renderQueue = jasmine.createSpyObj<DocumentRenderQueue>('DocumentRenderQueue', [
      'register',
      'unregister',
      'invalidate',
    ]);

    await TestBed.configureTestingModule({
      imports: [DocumentPageComponent],
      providers: [
        { provide: PdfjsService, useValue: pdfjsService },
        { provide: DocumentRenderQueue, useValue: renderQueue },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DocumentPageComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('page', page);
    fixture.componentRef.setInput('fitWidth', 300);
    fixture.componentRef.setInput('zoom', 1);
    await fixture.whenStable();
  });

  it('should fit the page to the available width', () => {
    expect(host().style.width).toBe('300px');
    expect(host().style.height).toBe('400px');
  });

  it('should scale the fitted page with the zoom', async () => {
    fixture.componentRef.setInput('zoom', 2);
    await fixture.whenStable();

    expect(host().style.width).toBe('600px');
    expect(host().style.height).toBe('800px');
  });

  it('should label the canvas with the page number', () => {
    expect(canvas().getAttribute('aria-label')).toBe('Page 3');
  });

  it('should expose the scale to the text layer', () => {
    expect(host().style.getPropertyValue('--scale-factor')).toBe('0.5');
    expect(host().style.getPropertyValue('--user-unit')).toBe('1');
  });

  it('should leave rendering to the render queue', () => {
    expect(renderQueue.register).toHaveBeenCalledOnceWith(component);
    expect(page.render).not.toHaveBeenCalled();
    expect(pdfjsService.renderTextLayer).not.toHaveBeenCalled();
  });

  it('should leave the render queue when destroyed', () => {
    fixture.destroy();

    expect(renderQueue.unregister).toHaveBeenCalledOnceWith(component);
  });

  it('should only show the painted image once rendering is done', async () => {
    await component.paint().promise;

    expect(canvas().width).toBeGreaterThan(0);
    expect(component.bitmapPixels()).toBe(canvas().width * canvas().height);
  });

  it('should cap the canvas size whatever the zoom', async () => {
    fixture.componentRef.setInput('zoom', 40);
    await fixture.whenStable();

    await component.paint().promise;

    expect(component.bitmapPixels()).toBeLessThanOrEqual(DOCUMENT_VIEWER_DESKTOP_MAX_CANVAS_PIXELS);
  });

  it('should free the bitmap when released', async () => {
    await component.paint().promise;

    component.release();

    expect(component.bitmapPixels()).toBe(0);
  });

  it('should keep the current image while zooming and ask for one repaint once zooming settles', async () => {
    await component.paint().promise;
    const widthBeforeZoom: number = canvas().width;

    fixture.componentRef.setInput('zoom', 2);
    fixture.componentRef.setInput('zoom', 3);
    await fixture.whenStable();

    expect(canvas().width).toBe(widthBeforeZoom);
    expect(renderQueue.invalidate).not.toHaveBeenCalled();

    await waitForRenderDelay();

    expect(renderQueue.invalidate).toHaveBeenCalledOnceWith(component);
  });

  it('should update the text layer on zoom instead of rebuilding it', async () => {
    component.buildTextLayer();
    await fixture.whenStable();
    textLayer.update.calls.reset();

    fixture.componentRef.setInput('zoom', 2);
    await waitForRenderDelay();

    expect(pdfjsService.renderTextLayer).toHaveBeenCalledTimes(1);
    expect(textLayer.update).toHaveBeenCalledWith({
      viewport: jasmine.objectContaining({ scale: 1 }),
    });
  });

  it('should empty the text layer when dropped', async () => {
    component.buildTextLayer();
    await fixture.whenStable();
    host().querySelector('.textLayer')?.append(document.createElement('span'));

    component.dropTextLayer();

    expect(host().querySelector('.textLayer')?.childElementCount).toBe(0);
  });
});
