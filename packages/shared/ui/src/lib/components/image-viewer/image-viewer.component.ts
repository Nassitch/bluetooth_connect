import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  InputSignal,
  output,
  OutputEmitterRef,
  Signal,
  signal,
  untracked,
  viewChild,
  WritableSignal,
} from '@angular/core';
import { UiLabels } from '../../config/ui-labels.interface';
import { UI_LABELS } from '../../config/ui-labels.token';
import { IMAGE_VIEWER_SWIPE_THRESHOLD } from '../../constants/image-viewer.constant';
import { AttachmentSource } from '../../models/attachment.type';
import { FileSizePipe } from '../../pipes/file-size.pipe';
import { FullDateTimePipe } from '../../pipes/full-date-time.pipe';
import { OverlayService } from '../../services/overlay.service';
import { animationsSettled } from '../../utils/animation.util';
import { ButtonComponent } from '../button/button.component';
import { IconComponent } from '../icon/icon.component';
import { SpinnerComponent } from '../spinner/spinner.component';

@Component({
  selector: 'ui-image-viewer',
  imports: [ButtonComponent, FileSizePipe, FullDateTimePipe, IconComponent, SpinnerComponent],
  templateUrl: './image-viewer.component.html',
  styleUrl: './image-viewer.component.css',
  host: {
    class: 'contents',
    '(document:keydown.escape)': 'close()',
    '(document:keydown.arrowleft)': 'goPrevious()',
    '(document:keydown.arrowright)': 'goNext()',
  },
})
export class ImageViewerComponent {
  protected readonly labels: UiLabels = inject<UiLabels>(UI_LABELS);

  public readonly file: InputSignal<AttachmentSource> = input.required<AttachmentSource>();
  public readonly url: InputSignal<string | undefined> = input<string | undefined>(undefined);
  public readonly loading: InputSignal<boolean> = input<boolean>(false);
  public readonly iconName: InputSignal<string> = input<string>('file');
  public readonly index: InputSignal<number> = input<number>(0);
  public readonly count: InputSignal<number> = input<number>(1);

  public readonly closed: OutputEmitterRef<void> = output<void>();
  public readonly navigate: OutputEmitterRef<number> = output<number>();

  protected readonly hasPrevious: Signal<boolean> = computed((): boolean => this.index() > 0);
  protected readonly hasNext: Signal<boolean> = computed(
    (): boolean => this.index() < this.count() - 1
  );
  protected readonly closing: WritableSignal<boolean> = signal<boolean>(false);
  protected readonly slideDirection: WritableSignal<number> = signal<number>(0);
  protected readonly leaving: WritableSignal<string | null> = signal<string | null>(null);

  protected readonly currentSources: Signal<string[]> = computed((): string[] => {
    const url: string | undefined = this.url();
    return url ? [url] : [];
  });
  protected readonly leavingSources: Signal<string[]> = computed((): string[] => {
    const leaving: string | null = this.leaving();
    return leaving ? [leaving] : [];
  });

  private readonly overlayElement: Signal<ElementRef<HTMLElement>> =
    viewChild.required<ElementRef<HTMLElement>>('overlay');
  private readonly injector: Injector = inject<Injector>(Injector);
  private destroyed: boolean = false;
  private shownUrl: string | null = null;
  private shownIndex: number | null = null;
  private swipeStart: PointerEvent | null = null;
  private swiped: boolean = false;

  constructor() {
    const element: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const overlay: OverlayService = inject<OverlayService>(OverlayService);
    afterNextRender({
      write: (): void => {
        if (!this.destroyed) {
          overlay.open(element);
        }
      },
    });
    effect((): void => {
      const url: string | undefined = this.url();
      const index: number = this.index();
      untracked((): void => this._onImageChange(url, index));
    });
    inject<DestroyRef>(DestroyRef).onDestroy((): void => {
      this.destroyed = true;
      overlay.dispose(element);
    });
  }

  protected close(): void {
    if (this.closing()) {
      return;
    }
    this.closing.set(true);
    afterNextRender(
      {
        read: (): void => {
          animationsSettled(this.overlayElement().nativeElement).then((): void => {
            if (!this.destroyed) {
              this.closed.emit();
            }
          });
        },
      },
      { injector: this.injector }
    );
  }

  protected onLeaveEnd(): void {
    this.leaving.set(null);
  }

  private _onImageChange(url: string | undefined, index: number): void {
    if (this.shownIndex !== null && index !== this.shownIndex) {
      this.slideDirection.set(index < this.shownIndex ? -1 : 1);
    }
    if (url && this.shownUrl && url !== this.shownUrl) {
      this.leaving.set(this.shownUrl);
    }
    this.shownUrl = url ?? null;
    this.shownIndex = index;
  }

  protected goPrevious(): void {
    if (this.hasPrevious()) {
      this.navigate.emit(this.index() - 1);
    }
  }

  protected goNext(): void {
    if (this.hasNext()) {
      this.navigate.emit(this.index() + 1);
    }
  }

  protected onBackdropClick(event: Event): void {
    if (this.swiped) {
      this.swiped = false;
      return;
    }
    if (event.target === event.currentTarget) {
      this.close();
    }
  }

  protected onPointerDown(event: PointerEvent): void {
    this.swiped = false;
    this.swipeStart = event.pointerType === 'touch' && event.isPrimary ? event : null;
  }

  protected onPointerUp(event: PointerEvent): void {
    const start: PointerEvent | null = this.swipeStart;
    this.swipeStart = null;
    if (!start || start.pointerId !== event.pointerId) {
      return;
    }
    const deltaX: number = event.clientX - start.clientX;
    const deltaY: number = event.clientY - start.clientY;
    this.swiped =
      Math.abs(deltaX) >= IMAGE_VIEWER_SWIPE_THRESHOLD && Math.abs(deltaX) > Math.abs(deltaY);
    if (!this.swiped) {
      return;
    }
    if (deltaX < 0) {
      this.goNext();
    } else {
      this.goPrevious();
    }
  }

  protected onPointerCancel(): void {
    this.swipeStart = null;
  }
}
