export interface PaintJob {
  promise: Promise<void>;
  cancel(): void;
}

export interface RenderablePage {
  readonly element: HTMLElement;
  order(): number;
  paint(): PaintJob;
  release(): void;
  bitmapPixels(): number;
  buildTextLayer(): void;
  dropTextLayer(): void;
}

export interface PageRenderState {
  near: boolean;
  onScreen: boolean;
  painted: boolean;
  dirty: boolean;
  hasTextLayer: boolean;
  lastUsed: number;
}
