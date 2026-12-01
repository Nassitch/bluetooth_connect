import { TestBed } from '@angular/core/testing';
import { DocumentRenderQueue } from './document-render-queue.service';
import { PaintJob, RenderablePage } from '../models/document-render.type';
import { DOCUMENT_TEXT_LAYER_IDLE_TIMEOUT_MS } from '../constants/document-viewer.constant';

interface FakePage extends RenderablePage {
  readonly paint: jasmine.Spy<() => PaintJob>;
  readonly release: jasmine.Spy<() => void>;
  readonly buildTextLayer: jasmine.Spy<() => void>;
  readonly dropTextLayer: jasmine.Spy<() => void>;
  finishPaint(): Promise<void>;
}

describe('DocumentRenderQueue', () => {
  const ROOT_HEIGHT_PX: number = 100;
  const PAGE_HEIGHT_PX: number = 120;
  const PAGE_PIXELS: number = 1000;

  let queue: DocumentRenderQueue;
  let root: HTMLElement;
  let pages: FakePage[];

  const nextFrame = (): Promise<void> =>
    new Promise<void>((resolve: () => void): number =>
      requestAnimationFrame((): void => resolve())
    );
  const settle = async (): Promise<void> => {
    await nextFrame();
    await nextFrame();
  };
  const waitForIdleWork = (): Promise<void> =>
    new Promise<void>((resolve: () => void): void => {
      setTimeout(resolve, DOCUMENT_TEXT_LAYER_IDLE_TIMEOUT_MS);
    });

  const createPage = (order: number): FakePage => {
    const element: HTMLElement = document.createElement('div');
    element.style.height = `${PAGE_HEIGHT_PX}px`;
    root.append(element);

    let painted: boolean = false;
    let resolvePaint: () => void = (): void => {};
    const fake: FakePage = {
      element,
      order: (): number => order,
      paint: jasmine.createSpy('paint').and.callFake((): PaintJob => ({
        promise: new Promise<void>((resolve: () => void): void => {
          resolvePaint = (): void => {
            painted = true;
            resolve();
          };
        }),
        cancel: (): void => {},
      })),
      release: jasmine.createSpy('release').and.callFake((): void => {
        painted = false;
      }),
      bitmapPixels: (): number => (painted ? PAGE_PIXELS : 0),
      buildTextLayer: jasmine.createSpy('buildTextLayer'),
      dropTextLayer: jasmine.createSpy('dropTextLayer'),
      finishPaint: async (): Promise<void> => {
        resolvePaint();
        await settle();
      },
    };
    return fake;
  };

  const paintedOrders = (): number[] =>
    pages
      .filter((page: FakePage): boolean => page.paint.calls.count() > 0)
      .map((page: FakePage): number => page.order());

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [DocumentRenderQueue] });
    queue = TestBed.inject(DocumentRenderQueue);

    root = document.createElement('div');
    root.style.height = `${ROOT_HEIGHT_PX}px`;
    root.style.overflow = 'auto';
    document.body.append(root);
    pages = [1, 2, 3, 4, 5, 6].map(createPage);
  });

  afterEach(() => {
    queue.detach();
    root.remove();
  });

  const start = async (cacheBudget: number): Promise<void> => {
    pages.forEach((page: FakePage): void => queue.register(page));
    queue.attach(root, cacheBudget);
    await settle();
  };

  it('should paint the page on screen first, one page at a time', async () => {
    await start(Number.MAX_SAFE_INTEGER);

    expect(paintedOrders()).toEqual([1]);

    await pages[0].finishPaint();

    expect(paintedOrders()).toEqual([1, 2]);
  });

  it('should never paint pages far from the screen', async () => {
    await start(Number.MAX_SAFE_INTEGER);
    await pages[0].finishPaint();
    await pages[1].finishPaint();

    expect(paintedOrders()).toEqual([1, 2]);
  });

  it('should build the text layer of the page on screen only once painting is done', async () => {
    await start(Number.MAX_SAFE_INTEGER);
    expect(pages[0].buildTextLayer).not.toHaveBeenCalled();

    await pages[0].finishPaint();
    await pages[1].finishPaint();
    await waitForIdleWork();

    expect(pages[0].buildTextLayer).toHaveBeenCalledTimes(1);
    expect(pages[1].buildTextLayer).not.toHaveBeenCalled();
  });

  it('should repaint an invalidated page without painting the others again', async () => {
    await start(Number.MAX_SAFE_INTEGER);
    await pages[0].finishPaint();
    await pages[1].finishPaint();

    queue.invalidate(pages[0]);

    expect(pages[0].paint).toHaveBeenCalledTimes(2);
    expect(pages[1].paint).toHaveBeenCalledTimes(1);
  });

  it('should release the least recently used pages beyond the cache budget', async () => {
    await start(PAGE_PIXELS * 2);
    await pages[0].finishPaint();
    await pages[1].finishPaint();

    root.scrollTop = PAGE_HEIGHT_PX * 4;
    await settle();
    await pages[4].finishPaint();
    await pages[5].finishPaint();

    expect(pages[0].release).toHaveBeenCalled();
    expect(pages[4].release).not.toHaveBeenCalled();
    expect(pages[5].release).not.toHaveBeenCalled();
  });
});
