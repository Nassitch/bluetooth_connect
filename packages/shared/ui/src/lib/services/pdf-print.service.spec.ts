import { TestBed } from '@angular/core/testing';
import { PdfPrintService } from './pdf-print.service';
import { PdfPrintProgress } from '../models/pdf-print.type';
import { PageViewport, PDFDocumentProxy, PDFPageProxy, RenderTask } from '../models/pdfjs.type';
import { PDF_PRINT_CONTAINER_CLASS, PDF_PRINT_HIDDEN_CLASS } from '../constants/pdf-print.constant';

describe('PdfPrintService', () => {
  const PAGE_COUNT: number = 3;

  let service: PdfPrintService;
  let print: jasmine.Spy;
  let pdf: PDFDocumentProxy;
  let renderedCanvases: HTMLCanvasElement[];

  const fakePage = (): PDFPageProxy =>
    ({
      getViewport: ({ scale }: { scale: number }): PageViewport =>
        ({ width: 20 * scale, height: 30 * scale, scale }) as PageViewport,
      render: ({ canvas }: { canvas: HTMLCanvasElement }): RenderTask => {
        renderedCanvases.push(canvas);
        return { promise: Promise.resolve(), cancel: (): void => {} } as unknown as RenderTask;
      },
    }) as unknown as PDFPageProxy;

  const classSelector = (classes: string): string =>
    classes
      .split(' ')
      .map((name: string): string => `.${CSS.escape(name)}`)
      .join('');
  const printContainer = (): HTMLElement | null =>
    document.body.querySelector(classSelector(PDF_PRINT_CONTAINER_CLASS));
  const hiddenElements = (): NodeListOf<Element> =>
    document.body.querySelectorAll(classSelector(PDF_PRINT_HIDDEN_CLASS));

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PdfPrintService);
    print = spyOn(window, 'print');
    renderedCanvases = [];
    pdf = {
      numPages: PAGE_COUNT,
      getPage: jasmine
        .createSpy('getPage')
        .and.callFake((): Promise<PDFPageProxy> => Promise.resolve(fakePage())),
    } as unknown as PDFDocumentProxy;
  });

  afterEach(() => {
    window.dispatchEvent(new Event('afterprint'));
  });

  it('should render every page through a single canvas', async () => {
    await service.print(pdf, (): void => {});

    expect(renderedCanvases.length).toBe(PAGE_COUNT);
    expect(new Set(renderedCanvases).size).toBe(1);
  });

  it('should report the progress after each page', async () => {
    const progress: PdfPrintProgress[] = [];

    await service.print(pdf, (step: PdfPrintProgress): void => {
      progress.push(step);
    });

    expect(progress).toEqual([
      { done: 1, total: PAGE_COUNT },
      { done: 2, total: PAGE_COUNT },
      { done: 3, total: PAGE_COUNT },
    ]);
  });

  it('should print one image per page and hide the rest of the page', async () => {
    await service.print(pdf, (): void => {});

    expect(print).toHaveBeenCalledTimes(1);
    expect(printContainer()?.querySelectorAll('img').length).toBe(PAGE_COUNT);
    expect(hiddenElements().length).toBe(document.body.children.length - 1);
  });

  it('should restore the page once printing is over', async () => {
    await service.print(pdf, (): void => {});

    window.dispatchEvent(new Event('afterprint'));

    expect(printContainer()).toBeNull();
    expect(hiddenElements().length).toBe(0);
  });
});
