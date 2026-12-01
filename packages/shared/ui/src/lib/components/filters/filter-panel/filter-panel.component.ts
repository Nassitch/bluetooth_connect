import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  DOCUMENT,
  ElementRef,
  inject,
  input,
  InputSignal,
  output,
  OutputEmitterRef,
  Signal,
  signal,
  WritableSignal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { fromEvent } from 'rxjs';
import { filter } from 'rxjs/operators';
import { FILTER_PANEL_OFFSET_PX } from '../../../constants/filter.constant';

@Component({
  selector: 'ui-filter-panel',
  templateUrl: './filter-panel.component.html',
  styleUrl: './filter-panel.component.css',
  host: {
    class:
      'fixed z-40 block w-max origin-top rounded-(--round-xs) shadow-lg transition duration-100',
    role: 'dialog',
    '[attr.aria-label]': 'label()',
    '[style.top.px]': 'top()',
    '[style.left.px]': 'left()',
    '[style.max-width.px]': 'maxWidth',
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'closed.emit()',
    '(window:resize)': 'closed.emit()',
  },
})
export class FilterPanelComponent {
  private readonly host: ElementRef<HTMLElement> = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly document: Document = inject<Document>(DOCUMENT);

  public anchor: InputSignal<DOMRect> = input.required<DOMRect>();
  public label: InputSignal<string> = input<string>('');

  public closed: OutputEmitterRef<void> = output<void>();

  private readonly viewportWidth: number = this.document.documentElement.clientWidth;
  private readonly width: WritableSignal<number> = signal<number>(0);

  protected readonly maxWidth: number = this.viewportWidth - FILTER_PANEL_OFFSET_PX * 2;
  protected readonly top: Signal<number> = computed(
    (): number => this.anchor().bottom + FILTER_PANEL_OFFSET_PX
  );
  protected readonly left: Signal<number> = computed((): number =>
    Math.max(
      FILTER_PANEL_OFFSET_PX,
      Math.min(this.anchor().left, this.viewportWidth - this.width() - FILTER_PANEL_OFFSET_PX)
    )
  );

  constructor() {
    const destroyRef: DestroyRef = inject<DestroyRef>(DestroyRef);

    afterNextRender((): void => {
      const observer: ResizeObserver = new ResizeObserver((): void =>
        this.width.set(this.host.nativeElement.offsetWidth)
      );

      observer.observe(this.host.nativeElement);
      destroyRef.onDestroy((): void => observer.disconnect());
    });

    fromEvent<Event>(this.document, 'scroll', { capture: true })
      .pipe(
        filter((event: Event): boolean => !this.isInside(event)),
        takeUntilDestroyed(destroyRef)
      )
      .subscribe((): void => this.closed.emit());
  }

  protected onDocumentClick(event: MouseEvent): void {
    const target: Element | null = event.target instanceof Element ? event.target : null;

    if (!this.isInside(event) && !target?.closest('[data-filter-trigger]')) {
      this.closed.emit();
    }
  }

  private isInside(event: Event): boolean {
    return event.composedPath().includes(this.host.nativeElement);
  }
}
