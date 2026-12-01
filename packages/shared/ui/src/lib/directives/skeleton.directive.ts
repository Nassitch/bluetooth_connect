import {
  AfterViewInit,
  Directive,
  effect,
  ElementRef,
  inject,
  input,
  InputSignal,
  OnDestroy,
  PLATFORM_ID,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { SkeletonVariant } from '../models/skeleton-variant.type';
import {
  SKELETON_AUTO_SIZED_VARIANT_BY_TAG,
  SKELETON_BACKGROUND,
  SKELETON_BORDER_RADIUS,
  SKELETON_CONTROL_SELECTOR,
  SKELETON_LABEL_SELECTOR,
} from '../constants/skeleton.constant';

@Directive({
  selector: '[uiSkeleton]',
})
export class SkeletonDirective implements AfterViewInit, OnDestroy {
  uiSkeleton: InputSignal<boolean> = input<boolean>(false);
  skeletonWidth: InputSignal<string | undefined> = input<string | undefined>();
  skeletonHeight: InputSignal<string | undefined> = input<string | undefined>();
  skeletonVariant: InputSignal<SkeletonVariant> = input<SkeletonVariant>('text');

  private readonly _host: ElementRef<HTMLElement> = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly _isBrowser: boolean = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly _skeletonEl: HTMLElement | null = this._isBrowser
    ? document.createElement('div')
    : null;
  private _initialized: boolean = false;

  constructor() {
    effect((): void => {
      const isLoading: boolean = this.uiSkeleton();
      if (this._initialized) this._render(isLoading);
    });
  }

  ngAfterViewInit(): void {
    if (!this._isBrowser) {
      return;
    }

    this._buildSkeleton();
    this._initialized = true;
    this._render(this.uiSkeleton());
  }

  ngOnDestroy(): void {
    this._skeletonEl?.remove();
  }

  private _resolveVariant(): SkeletonVariant {
    return SKELETON_AUTO_SIZED_VARIANT_BY_TAG[this._host.nativeElement.tagName] ?? this.skeletonVariant();
  }

  private _isAutoSized(): boolean {
    return this._host.nativeElement.tagName in SKELETON_AUTO_SIZED_VARIANT_BY_TAG;
  }

  private _visibleElement(selector: string): HTMLElement | null {
    const candidates: HTMLElement[] = Array.from(
      this._host.nativeElement.querySelectorAll<HTMLElement>(selector)
    );

    return (
      candidates.find((element: HTMLElement): boolean => element.getClientRects().length > 0) ??
      null
    );
  }

  private _mirroredControl(): HTMLElement | null {
    if (this.skeletonWidth() || this.skeletonHeight()) {
      return null;
    }

    return this._visibleElement(SKELETON_CONTROL_SELECTOR);
  }

  private _buildSkeleton(): void {
    const skeleton: HTMLElement | null = this._skeletonEl;
    if (!skeleton) {
      return;
    }

    skeleton.classList.add('animate-pulse');

    const control: HTMLElement | null = this._mirroredControl();

    if (control) {
      this._buildMirroredSkeleton(skeleton, control);
      return;
    }

    this._buildPlainSkeleton(skeleton);
  }

  private _buildMirroredSkeleton(skeleton: HTMLElement, control: HTMLElement): void {
    const hostRect: DOMRect = this._host.nativeElement.getBoundingClientRect();
    const label: HTMLElement | null = this._visibleElement(SKELETON_LABEL_SELECTOR);

    skeleton.style.position = 'relative';
    skeleton.style.display = 'block';
    skeleton.style.width = `${hostRect.width}px`;
    skeleton.style.height = `${hostRect.height}px`;

    if (label) {
      skeleton.appendChild(this._mirrorBlock(hostRect, label, SKELETON_BORDER_RADIUS.text));
    }

    skeleton.appendChild(
      this._mirrorBlock(hostRect, control, window.getComputedStyle(control).borderRadius)
    );
  }

  private _mirrorBlock(hostRect: DOMRect, source: HTMLElement, borderRadius: string): HTMLElement {
    const rect: DOMRect = source.getBoundingClientRect();
    const block: HTMLElement = document.createElement('div');

    block.style.position = 'absolute';
    block.style.left = `${rect.left - hostRect.left}px`;
    block.style.top = `${rect.top - hostRect.top}px`;
    block.style.width = `${rect.width}px`;
    block.style.height = `${rect.height}px`;
    block.style.borderRadius = borderRadius;
    block.style.backgroundColor = SKELETON_BACKGROUND;

    return block;
  }

  private _buildPlainSkeleton(skeleton: HTMLElement): void {
    const variant: SkeletonVariant = this._resolveVariant();
    const computed: CSSStyleDeclaration = window.getComputedStyle(this._host.nativeElement);

    skeleton.style.display = 'block';
    skeleton.style.width = this._resolveWidth(computed);
    skeleton.style.height = this._resolveHeight(computed);
    skeleton.style.backgroundColor = SKELETON_BACKGROUND;

    if (variant === 'button') {
      skeleton.classList.add('btn');
      skeleton.style.pointerEvents = 'none';
      skeleton.style.color = 'transparent';
    } else {
      skeleton.style.borderRadius = SKELETON_BORDER_RADIUS[variant];
    }
  }

  private _resolveWidth(computed: CSSStyleDeclaration): string {
    if (this.skeletonWidth()) return this.skeletonWidth()!;
    if (this._isAutoSized()) return computed.width;
    return '100%';
  }

  private _resolveHeight(computed: CSSStyleDeclaration): string {
    if (this.skeletonHeight()) return this.skeletonHeight()!;
    if (this._isAutoSized()) return computed.height;

    const variant: SkeletonVariant = this._resolveVariant();

    if (variant === 'text') {
      const lineHeight: string = computed.lineHeight;
      return lineHeight !== 'normal' ? lineHeight : computed.fontSize;
    }
    if (variant === 'circle') return this._resolveWidth(computed);

    return computed.height;
  }

  private _render(isLoading: boolean): void {
    if (!this._skeletonEl) {
      return;
    }

    if (isLoading) {
      this._host.nativeElement.style.display = 'none';
      this._host.nativeElement.parentNode?.insertBefore(this._skeletonEl, this._host.nativeElement);
    } else {
      this._host.nativeElement.style.display = '';
      this._skeletonEl.remove();
    }
  }
}
