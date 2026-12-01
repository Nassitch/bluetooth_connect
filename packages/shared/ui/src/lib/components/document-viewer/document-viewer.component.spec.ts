import { Component, Signal, TemplateRef, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { DocumentViewerComponent } from './document-viewer.component';
import { PdfjsService } from '../../services/pdfjs.service';
import { PdfPrintService } from '../../services/pdf-print.service';
import { ToastService } from '../../services/toast.service';
import { UI_LABELS_FR } from '../../config/ui-labels.constant';
import {
  DocumentPageOverlayContext,
  DocumentViewerExtension,
} from '../../models/document-viewer-extension.interface';
import { PdfDocumentView } from '../../models/document-viewer.type';
import { PdfPrintProgressListener } from '../../models/pdf-print.type';
import { PageViewport, PDFDocumentProxy, PDFPageProxy, RenderTask } from '../../models/pdfjs.type';
import {
  DOCUMENT_VIEWER_SELECTING_CLASS,
} from '../../constants/document-viewer.constant';

@Component({
  template: `
    <ng-template #toolbar><p class="test-toolbar">Tools</p></ng-template>
    <ng-template #actions><button type="button" class="test-action">Act</button></ng-template>
    <ng-template #pageOverlay let-page><span class="test-overlay">{{ page }}</span></ng-template>
  `,
})
class ViewerExtensionHostComponent {
  public readonly toolbar: Signal<TemplateRef<void>> = viewChild.required<TemplateRef<void>>('toolbar');
  public readonly actions: Signal<TemplateRef<void>> = viewChild.required<TemplateRef<void>>('actions');
  public readonly pageOverlay: Signal<TemplateRef<DocumentPageOverlayContext>> =
    viewChild.required<TemplateRef<DocumentPageOverlayContext>>('pageOverlay');
}

describe('DocumentViewerComponent', () => {
  let fixture: ComponentFixture<DocumentViewerComponent>;
  let component: DocumentViewerComponent;
  let pdfjsService: jasmine.SpyObj<PdfjsService>;
  let pdfPrintService: jasmine.SpyObj<PdfPrintService>;
  let toast: jasmine.SpyObj<ToastService>;
  let destroy: jasmine.Spy;
  let view: PdfDocumentView;

  const blob: Blob = new Blob(['%PDF-1.7'], { type: 'application/pdf' });
  const fakePage = (pageNumber: number, height: number = 800): PDFPageProxy =>
    ({
      pageNumber,
      getViewport: ({ scale }: { scale: number }): PageViewport =>
        ({ width: 600 * scale, height: height * scale, scale, userUnit: 1 }) as PageViewport,
      render: (): RenderTask =>
        ({ promise: Promise.resolve(), cancel: (): void => {} }) as RenderTask,
    }) as unknown as PDFPageProxy;
  const pages: PDFPageProxy[] = [fakePage(1), fakePage(2), fakePage(3)];

  const renderedPages = (): number =>
    fixture.nativeElement.querySelectorAll('ui-document-page').length;
  const query = (selector: string): HTMLElement | null =>
    document.body.querySelector(`ui-document-viewer ${selector}`) ??
    fixture.nativeElement.querySelector(selector);
  const buttonByLabel = (label: string): HTMLButtonElement | null =>
    fixture.nativeElement.querySelector(`button[aria-label="${label}"]`);
  const zoomLabel = (): string => query('.zoom-level')?.textContent?.trim() ?? '';
  const pageIndicator = (): string => query('.page-indicator')?.textContent?.trim() ?? '';
  const nextFrame = (): Promise<void> =>
    new Promise<void>((resolve: () => void): number =>
      requestAnimationFrame((): void => resolve())
    );
  const scrollToBottom = async (): Promise<void> => {
    await nextFrame();
    await fixture.whenStable();
    const scroller: HTMLElement = query('.document-scroller') as HTMLElement;
    scroller.scrollTop = scroller.scrollHeight;
    scroller.dispatchEvent(new Event('scroll'));
    await nextFrame();
    await fixture.whenStable();
  };

  const open = async (): Promise<void> => {
    component.open();
    await fixture.whenStable();
  };

  beforeEach(async () => {
    destroy = jasmine.createSpy('destroy').and.resolveTo();
    view = {
      blob,
      document: { loadingTask: { destroy }, numPages: pages.length } as unknown as PDFDocumentProxy,
      firstPage: pages[0],
    };
    pdfjsService = jasmine.createSpyObj<PdfjsService>('PdfjsService', [
      'openDocument',
      'loadPages',
      'renderTextLayer',
    ]);
    pdfjsService.openDocument.and.resolveTo(view);
    pdfjsService.loadPages.and.resolveTo(pages);
    pdfjsService.renderTextLayer.and.resolveTo();
    pdfPrintService = jasmine.createSpyObj<PdfPrintService>('PdfPrintService', ['print']);
    pdfPrintService.print.and.resolveTo();
    toast = jasmine.createSpyObj<ToastService>('ToastService', ['error', 'success']);

    await TestBed.configureTestingModule({
      imports: [DocumentViewerComponent],
      providers: [
        { provide: PdfjsService, useValue: pdfjsService },
        { provide: PdfPrintService, useValue: pdfPrintService },
        { provide: ToastService, useValue: toast },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DocumentViewerComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('filename', 'cerfa.pdf');
    fixture.componentRef.setInput('loader', () => of(blob));
    await fixture.whenStable();
  });

  it('should not load the document before being opened', () => {
    expect(pdfjsService.openDocument).not.toHaveBeenCalled();
  });

  it('should load the document when opened', async () => {
    await open();

    expect(pdfjsService.openDocument).toHaveBeenCalledWith(blob, jasmine.any(AbortSignal));
    expect(fixture.nativeElement.textContent).toContain('cerfa.pdf');
  });

  it('should zoom in and out within the zoom levels', async () => {
    await open();
    expect(zoomLabel()).toBe('100 %');

    buttonByLabel('Zoomer')?.click();
    await fixture.whenStable();
    expect(zoomLabel()).toBe('125 %');

    buttonByLabel('Dézoomer')?.click();
    buttonByLabel('Dézoomer')?.click();
    await fixture.whenStable();
    expect(zoomLabel()).toBe('75 %');
  });

  it('should show an error message when the document cannot be read', async () => {
    pdfjsService.openDocument.and.rejectWith(new Error('Invalid PDF'));

    await open();

    expect(query('.viewer-error')?.textContent).toContain(UI_LABELS_FR.viewer.loadError);
  });

  it('should release the document when closed', async () => {
    await open();

    (component as unknown as { onClosed: () => void }).onClosed();
    await fixture.whenStable();

    expect(destroy).toHaveBeenCalled();
  });

  it('should show the first page without waiting for the other pages', async () => {
    pdfjsService.loadPages.and.returnValue(new Promise<never>((): void => {}));

    await open();

    expect(renderedPages()).toBe(1);
    expect(pageIndicator()).toBe('Page 1 / 3');
  });

  it('should show every page once they are loaded', async () => {
    await open();

    expect(pdfjsService.loadPages).toHaveBeenCalledOnceWith(view.document);
    expect(renderedPages()).toBe(3);
  });

  it('should show an error message when the pages cannot be read', async () => {
    pdfjsService.loadPages.and.rejectWith(new Error('Invalid page tree'));

    await open();

    expect(query('.viewer-error')?.textContent).toContain(UI_LABELS_FR.viewer.loadError);
  });

  it('should show the first page out of the page count once opened', async () => {
    await open();

    expect(pageIndicator()).toBe('Page 1 / 3');
  });

  it('should follow the page shown in the middle of the viewer while scrolling', async () => {
    await open();
    await scrollToBottom();

    expect(pageIndicator()).toBe('Page 3 / 3');
  });

  it('should show the last page once scrolled to the bottom, even when it is short', async () => {
    pdfjsService.loadPages.and.resolveTo([fakePage(1), fakePage(2), fakePage(3, 40)]);

    await open();
    await scrollToBottom();

    expect(pageIndicator()).toBe('Page 3 / 3');
  });

  it('should mark the viewer as selecting text until the pointer is released', async () => {
    await open();
    const scroller: HTMLElement = query('.document-scroller') as HTMLElement;

    scroller.dispatchEvent(new PointerEvent('pointerdown'));
    expect(scroller.classList).toContain(DOCUMENT_VIEWER_SELECTING_CLASS);

    document.dispatchEvent(new PointerEvent('pointerup'));
    expect(scroller.classList).not.toContain(DOCUMENT_VIEWER_SELECTING_CLASS);
  });

  it('should reserve the scrollbar space to keep the page width stable', async () => {
    await open();

    expect(getComputedStyle(query('.document-scroller') as HTMLElement).scrollbarGutter).toBe(
      'stable'
    );
  });

  it('should hide the page indicator before the document is loaded', () => {
    expect(pageIndicator()).toBe('');
  });

  describe('print', () => {
    const printButton = (): HTMLButtonElement | null =>
      fixture.nativeElement.querySelector('.print-button button');

    it('should print every page of the opened document', async () => {
      await open();

      printButton()?.click();
      await fixture.whenStable();

      expect(pdfPrintService.print).toHaveBeenCalledOnceWith(view.document, jasmine.any(Function));
    });

    it('should show the print preparation progress', async () => {
      let report: PdfPrintProgressListener = (): void => {};
      pdfPrintService.print.and.callFake(
        (_pdf: PDFDocumentProxy, onProgress: PdfPrintProgressListener): Promise<void> => {
          report = onProgress;
          return new Promise<never>((): void => {});
        }
      );
      await open();

      printButton()?.click();
      report({ done: 2, total: 3 });
      await fixture.whenStable();

      expect(printButton()?.textContent).toContain('Préparation 2 / 3');
    });

    it('should tell the user when the document cannot be printed', async () => {
      pdfPrintService.print.and.rejectWith(new Error('render failed'));
      await open();

      printButton()?.click();
      await fixture.whenStable();

      expect(toast.error).toHaveBeenCalledWith(UI_LABELS_FR.viewer.printError);
    });

    it('should not print before the document is loaded', () => {
      printButton()?.click();

      expect(pdfPrintService.print).not.toHaveBeenCalled();
    });
  });

  describe('extension', () => {
    let host: ComponentFixture<ViewerExtensionHostComponent>;
    let opened: jasmine.Spy;
    let closed: jasmine.Spy;

    const extensionOf = (instance: ViewerExtensionHostComponent): DocumentViewerExtension => ({
      toolbar: instance.toolbar(),
      actions: instance.actions(),
      pageOverlay: instance.pageOverlay(),
      scrollerHeight: '20rem',
      opened,
      closed,
    });

    beforeEach(async () => {
      opened = jasmine.createSpy('opened');
      closed = jasmine.createSpy('closed');
      host = TestBed.createComponent(ViewerExtensionHostComponent);
      await host.whenStable();
      fixture.componentRef.setInput('extension', extensionOf(host.componentInstance));
    });

    it('should render the extension toolbar, actions and page overlays', async () => {
      await open();

      expect(query('.test-toolbar')).not.toBeNull();
      expect(query('.test-action')).not.toBeNull();
      expect(document.body.querySelectorAll('ui-document-viewer .test-overlay').length).toBe(
        pages.length
      );
    });

    it('should apply the extension scroller height', async () => {
      await open();

      expect((query('.document-scroller') as HTMLElement).style.height).toBe('20rem');
    });

    it('should notify the extension when opened and closed', async () => {
      await open();
      expect(opened).toHaveBeenCalled();

      (component as unknown as { onClosed: () => void }).onClosed();

      expect(closed).toHaveBeenCalled();
    });
  });
});
