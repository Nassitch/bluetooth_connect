import {
  Directive,
  DOCUMENT,
  input,
  ElementRef,
  Renderer2,
  OnDestroy,
  inject,
  InputSignal,
  PendingTasks,
  signal,
  WritableSignal,
} from '@angular/core';
import { OVERLAY_LISTENER_OPTIONS } from '../constants/overlay.constant';
import {
  TOOLTIP_DEFAULT_DELAY_MS,
  TOOLTIP_ID_PREFIX,
  TOOLTIP_TOUCH_POINTER_TYPE,
} from '../constants/tooltip.constant';
import { Position } from '../models/position.type';
import { TooltipOverlayModule } from '../models/tooltip-overlay.type';
import { listenWhile } from '../utils/listen-while.util';
import { uniqueId } from '../utils/unique-id.util';

@Directive({
  selector: '[uiTooltip]',
  host: {
    '(mouseenter)': 'onMouseEnter()',
    '(mouseleave)': 'onMouseLeave()',
    '(pointerdown)': 'onPointerDown($event)',
    '(click)': 'onClick()',
    '(focusin)': 'onFocusIn($event)',
    '(focusout)': 'onFocusOut()',
  },
})
export class TooltipDirective implements OnDestroy {
  private elementRef: ElementRef<HTMLElement> = inject<ElementRef<HTMLElement>>(
    ElementRef<HTMLElement>
  );
  private renderer: Renderer2 = inject<Renderer2>(Renderer2);
  private readonly document: Document = inject<Document>(DOCUMENT);
  private readonly pendingTasks: PendingTasks = inject<PendingTasks>(PendingTasks);

  public uiTooltip: InputSignal<string> = input.required<string>();
  public tooltipPosition: InputSignal<Position> = input<Position>('top');
  public tooltipDelay: InputSignal<number> = input<number>(TOOLTIP_DEFAULT_DELAY_MS);

  private readonly tooltipId: string = uniqueId(TOOLTIP_ID_PREFIX);
  private readonly visible: WritableSignal<boolean> = signal<boolean>(false);

  private overlay: TooltipOverlayModule | null = null;
  private overlayLoading: Promise<TooltipOverlayModule> | null = null;
  private tooltipElement: HTMLElement | null = null;
  private showTimeout: ReturnType<typeof setTimeout> | null = null;
  private showRequested: boolean = false;
  private lastPointerType: string = '';

  constructor() {
    listenWhile(this.visible, (): Document => this.document, {
      pointerdown: (event: Event): void => this.onDocumentPointerDown(event),
      keydown: (event: Event): void => {
        if ((event as KeyboardEvent).key === 'Escape') {
          this.hide();
        }
      },
    });
    listenWhile(
      this.visible,
      (): Window | null => this.document.defaultView,
      { scroll: (): void => this.hide() },
      OVERLAY_LISTENER_OPTIONS
    );
  }

  public onMouseEnter(): void {
    if (this.uiTooltip()) {
      void this.loadOverlay();
    }
    this.showTimeout = setTimeout((): void => {
      this.show();
    }, this.tooltipDelay());
  }

  public onMouseLeave(): void {
    this.cancelPendingShow();
    this.hide();
  }

  public onFocusIn(event: FocusEvent): void {
    if ((event.target as Element).matches(':focus-visible')) {
      this.show();
    }
  }

  public onFocusOut(): void {
    this.cancelPendingShow();
    this.hide();
  }

  public onPointerDown(event: PointerEvent): void {
    this.lastPointerType = event.pointerType;
  }

  public onClick(): void {
    if (this.lastPointerType !== TOOLTIP_TOUCH_POINTER_TYPE) {
      return;
    }

    this.cancelPendingShow();

    if (this.tooltipElement) {
      this.hide();
    } else {
      this.show();
    }
  }

  public onDocumentPointerDown(event: Event): void {
    if (!this.tooltipElement || this.elementRef.nativeElement.contains(event.target as Node)) {
      return;
    }
    this.hide();
  }

  public ngOnDestroy(): void {
    this.cancelPendingShow();
    this.hide();
  }

  private cancelPendingShow(): void {
    if (this.showTimeout) {
      clearTimeout(this.showTimeout);
      this.showTimeout = null;
    }
  }

  private loadOverlay(): Promise<TooltipOverlayModule> {
    this.overlayLoading ??= import('../utils/tooltip-overlay.util').then(
      (overlay: TooltipOverlayModule): TooltipOverlayModule => (this.overlay = overlay)
    );

    return this.overlayLoading;
  }

  private show(): void {
    if (this.tooltipElement || !this.uiTooltip()) {
      return;
    }

    this.showRequested = true;

    if (this.overlay) {
      this.render(this.overlay);
      return;
    }

    void this.pendingTasks.run(async (): Promise<void> => {
      const overlay: TooltipOverlayModule = await this.loadOverlay();
      if (this.showRequested && !this.tooltipElement) {
        this.render(overlay);
      }
    });
  }

  private render(overlay: TooltipOverlayModule): void {
    const host: HTMLElement = this.elementRef.nativeElement;
    const text: string = this.uiTooltip();
    const element: HTMLElement = overlay.createTooltipElement(
      this.renderer,
      this.document,
      text,
      this.tooltipId
    );

    this.tooltipElement = element;
    overlay.positionTooltip(this.renderer, this.document, element, host, this.tooltipPosition());
    overlay.animateTooltipEnter(element);
    overlay.linkTooltipDescription(this.renderer, host, text, this.tooltipId, true);
    this.visible.set(true);
  }

  private hide(): void {
    this.showRequested = false;

    if (!this.tooltipElement || !this.overlay) {
      return;
    }

    this.renderer.removeChild(this.document.body, this.tooltipElement);
    this.tooltipElement = null;
    this.overlay.linkTooltipDescription(
      this.renderer,
      this.elementRef.nativeElement,
      this.uiTooltip(),
      this.tooltipId,
      false
    );
    this.visible.set(false);
  }
}
