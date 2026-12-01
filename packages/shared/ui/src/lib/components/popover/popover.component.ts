import {
  afterRenderEffect,
  Component,
  DOCUMENT,
  effect,
  ElementRef,
  inject,
  input,
  signal,
  untracked,
  viewChild,
  InputSignal,
  WritableSignal,
  Signal,
} from '@angular/core';
import { PopoverAlign } from '../../models/popover-align.type';
import { PopoverPlacement } from '../../models/popover-placement.interface';
import { Position } from '../../models/position.type';
import { NO_HOVER_MEDIA_QUERY } from '../../constants/no-hover.constant';
import {
  OVERLAY_FOCUSABLE_SELECTOR,
  OVERLAY_LISTENER_OPTIONS,
} from '../../constants/overlay.constant';
import { listenWhile } from '../../utils/listen-while.util';
import { uniqueId } from '../../utils/unique-id.util';
import { popoverPlacement } from '../../utils/popover-placement.util';

@Component({
  selector: 'ui-popover',
  imports: [],
  templateUrl: './popover.component.html',
  styleUrl: './popover.component.css',
  host: {
    '(keydown.escape)': 'onEscapeKey($event)',
  },
})
export class PopoverComponent {
  public title: InputSignal<string | undefined> = input<string>();
  public text: InputSignal<string | undefined> = input<string>();
  public position: InputSignal<Position> = input<Position>('bottom');
  public trigger: InputSignal<'click' | 'hover'> = input<'click' | 'hover'>('click');
  public align: InputSignal<PopoverAlign> = input<PopoverAlign>('start');
  public overlay: InputSignal<boolean> = input<boolean>(false);

  private _isOpen: WritableSignal<boolean> = signal<boolean>(false);
  public readonly isOpen: Signal<boolean> = this._isOpen.asReadonly();

  private readonly triggerElement: Signal<ElementRef<HTMLDivElement>> =
    viewChild.required<ElementRef<HTMLDivElement>>('triggerElement');
  private readonly panel: Signal<ElementRef<HTMLDivElement> | undefined> =
    viewChild<ElementRef<HTMLDivElement>>('panel');
  protected readonly placement: WritableSignal<PopoverPlacement | null> =
    signal<PopoverPlacement | null>(null);

  protected readonly panelId: string = uniqueId('ui-popover');
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly document: Document = inject<Document>(DOCUMENT);

  constructor() {
    listenWhile(this._isOpen, (): Document => this.document, {
      click: (event: Event): void => this.onClickOutside(event),
      keydown: (event: Event): void => {
        if ((event as KeyboardEvent).key === 'Escape') {
          this.close();
        }
      },
    });
    afterRenderEffect({
      write: (): void => {
        const open: boolean = this._isOpen();
        untracked((): void => this._syncTriggerAria(open));
      },
    });
    afterRenderEffect((): void => {
      const panel: HTMLDivElement | undefined = this.panel()?.nativeElement;
      if (panel && this.overlay()) untracked((): void => this._placePanel(panel));
    });

    effect((onCleanup: (cleanup: () => void) => void): void => {
      if (!this.overlay() || !this._isOpen()) return;

      const reposition: () => void = (): void => {
        const panel: HTMLDivElement | undefined = this.panel()?.nativeElement;
        if (panel) this._placePanel(panel);
      };
      window.addEventListener('scroll', reposition, OVERLAY_LISTENER_OPTIONS);
      window.addEventListener('resize', reposition, OVERLAY_LISTENER_OPTIONS);

      onCleanup((): void => {
        window.removeEventListener('scroll', reposition, OVERLAY_LISTENER_OPTIONS);
        window.removeEventListener('resize', reposition, OVERLAY_LISTENER_OPTIONS);
      });
    });
  }

  public toggle(): void {
    this._setOpen(!this._isOpen());
  }

  public open(): void {
    this._setOpen(true);
  }

  public close(): void {
    this._setOpen(false);
  }

  public onTriggerClick(): void {
    if (this.opensOnClick()) {
      this.toggle();
    }
  }

  public onTriggerEnter(): void {
    if (this.opensOnHover()) {
      this.open();
    }
  }

  public onTriggerLeave(): void {
    if (this.opensOnHover()) {
      this.close();
    }
  }

  private opensOnHover(): boolean {
    return this.trigger() === 'hover' && this.canHover();
  }

  private opensOnClick(): boolean {
    return this.trigger() === 'click' || !this.canHover();
  }

  private canHover(): boolean {
    return typeof window === 'undefined' || !window.matchMedia(NO_HOVER_MEDIA_QUERY).matches;
  }

  public onClickOutside(event: Event): void {
    if (!this.host.contains(event.target as Node)) {
      this.close();
    }
  }

  protected onTriggerFocusIn(event: FocusEvent): void {
    if (this.trigger() === 'hover' && (event.target as Element).matches(':focus-visible')) {
      this.open();
    }
  }

  protected onTriggerFocusOut(event: FocusEvent): void {
    if (
      this.trigger() === 'hover' &&
      !this.triggerElement().nativeElement.contains(event.relatedTarget as Node | null)
    ) {
      this.close();
    }
  }

  protected onEscapeKey(event: Event): void {
    if (!this._isOpen()) {
      return;
    }
    event.stopPropagation();
    const focusInside: boolean = this.host.contains(this.document.activeElement);
    this.close();
    if (focusInside) {
      this.triggerFocusable()?.focus();
    }
  }

  private triggerFocusable(): HTMLElement | null {
    return this.triggerElement().nativeElement.querySelector<HTMLElement>(
      OVERLAY_FOCUSABLE_SELECTOR
    );
  }

  private _syncTriggerAria(open: boolean): void {
    const focusable: HTMLElement | null = this.triggerFocusable();
    if (!focusable) {
      return;
    }
    if (this.trigger() === 'hover') {
      this._toggleAttribute(focusable, 'aria-describedby', open ? this.panelId : null);
      return;
    }
    focusable.setAttribute('aria-expanded', String(open));
    this._toggleAttribute(focusable, 'aria-controls', open ? this.panelId : null);
  }

  private _toggleAttribute(element: HTMLElement, name: string, value: string | null): void {
    if (value === null) {
      element.removeAttribute(name);
    } else {
      element.setAttribute(name, value);
    }
  }

  private _setOpen(open: boolean): void {
    if (open === this._isOpen()) return;
    this.placement.set(null);
    this._isOpen.set(open);
  }

  private _placePanel(panel: HTMLDivElement): void {
    if (typeof panel.showPopover === 'function' && !panel.matches(':popover-open')) {
      panel.showPopover();
    }
    const viewport: HTMLElement = document.documentElement;
    const borders: number = panel.offsetHeight - panel.clientHeight;
    this.placement.set(
      popoverPlacement(
        this.triggerElement().nativeElement.getBoundingClientRect(),
        { width: panel.offsetWidth, height: panel.scrollHeight + borders },
        { width: viewport.clientWidth, height: viewport.clientHeight },
        this.position(),
        this.align()
      )
    );
  }
}
