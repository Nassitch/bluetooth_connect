import { TemplateRef } from '@angular/core';

export interface DocumentPageOverlayContext {
  readonly $implicit: number;
  readonly ratio: number;
}

export interface DocumentViewerExtension {
  readonly toolbar: TemplateRef<void> | null;
  readonly actions: TemplateRef<void> | null;
  readonly pageOverlay: TemplateRef<DocumentPageOverlayContext> | null;
  readonly scrollerHeight: string | null;
  readonly opened: () => void;
  readonly closed: () => void;
}
