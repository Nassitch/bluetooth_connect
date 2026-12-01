import { inject, Injectable, PLATFORM_ID, signal, Signal, WritableSignal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

import { UiConfig } from '../config/ui-config.interface';
import { UI_CONFIG } from '../config/ui-config.token';
import {
  ICON_CUSTOM_PREFIX,
  ICON_DEFAULT_VIEW_BOX,
  ICON_SOLID_SUFFIX,
  ICON_SPRITE_PREFIX,
  ICON_SPRITE_SOURCE,
} from '../constants/icon.constant';
import { ICON_SOLID_NAMES, ICON_SPRITE_VERSION } from '../constants/icon-sprite.constant';

@Injectable({
  providedIn: 'root',
})
export class IconService {
  private readonly sanitizer: DomSanitizer = inject<DomSanitizer>(DomSanitizer);
  private readonly http: HttpClient = inject<HttpClient>(HttpClient);
  private readonly config: UiConfig = inject<UiConfig>(UI_CONFIG);
  private readonly isBrowser: boolean = isPlatformBrowser(inject(PLATFORM_ID));

  private readonly iconCache: WritableSignal<ReadonlyMap<string, SafeHtml>> = signal<
    ReadonlyMap<string, SafeHtml>
  >(new Map<string, SafeHtml>());
  private readonly settledSources: WritableSignal<ReadonlySet<string>> = signal<
    ReadonlySet<string>
  >(new Set<string>());
  private readonly requestedSources: Set<string> = new Set<string>();

  public readonly icons: Signal<ReadonlyMap<string, SafeHtml>> = this.iconCache.asReadonly();
  public readonly spriteUrl: string = `${this.config.iconBaseUrl}/${this.config.iconSpriteFile}?v=${ICON_SPRITE_VERSION}`;

  public preload(): void {
    this.request(ICON_SPRITE_SOURCE);
  }

  public load(iconPath: string): void {
    this.request(this.sourceOf(iconPath));
  }

  public isPending(iconPath: string): boolean {
    return !this.settledSources().has(this.sourceOf(iconPath));
  }

  public resolve(iconName: string, solid: boolean): string {
    const solidName: string = `${iconName}${ICON_SOLID_SUFFIX}`;
    return solid && ICON_SOLID_NAMES.has(solidName) ? solidName : iconName;
  }

  private sourceOf(iconPath: string): string {
    return iconPath.startsWith(ICON_CUSTOM_PREFIX) ? iconPath : ICON_SPRITE_SOURCE;
  }

  private request(source: string): void {
    if (!this.isBrowser || this.requestedSources.has(source)) {
      return;
    }

    this.requestedSources.add(source);

    if (source === ICON_SPRITE_SOURCE) {
      this.fetchSprite();
      return;
    }

    this.fetchFile(source);
  }

  private fetchSprite(): void {
    this.http.get(this.spriteUrl, { responseType: 'text' }).subscribe({
      next: (content: string): void => {
        this.iconCache.update(
          (cache: ReadonlyMap<string, SafeHtml>): ReadonlyMap<string, SafeHtml> =>
            this.mergeSprite(cache, content)
        );
        this.markSettled(ICON_SPRITE_SOURCE);
      },
      error: (error: unknown): void => {
        console.error('Sprite loading failed', error);
        this.markSettled(ICON_SPRITE_SOURCE);
      },
    });
  }

  private fetchFile(iconPath: string): void {
    this.http.get(`${this.config.iconBaseUrl}/${iconPath}.svg`, { responseType: 'text' }).subscribe({
      next: (svgText: string): void => {
        this.cacheIcon(iconPath, this.sanitizer.bypassSecurityTrustHtml(svgText));
        this.markSettled(iconPath);
      },
      error: (error: unknown): void => {
        console.error(`Icon "${iconPath}" loading failed`, error);
        this.markSettled(iconPath);
      },
    });
  }

  private mergeSprite(
    cache: ReadonlyMap<string, SafeHtml>,
    content: string
  ): ReadonlyMap<string, SafeHtml> {
    const doc: Document = new DOMParser().parseFromString(content, 'image/svg+xml');
    const symbols: NodeListOf<Element> = doc.querySelectorAll('symbol');
    const next: Map<string, SafeHtml> = new Map<string, SafeHtml>(cache);

    symbols.forEach((symbol: Element): void => {
      const id: string = symbol.id;
      if (!id) {
        return;
      }

      const markup: string = `<svg xmlns="http://www.w3.org/2000/svg" ${this.symbolAttributes(symbol)}>${symbol.innerHTML}</svg>`;
      next.set(`${ICON_SPRITE_PREFIX}${id}`, this.sanitizer.bypassSecurityTrustHtml(markup));
    });

    return next;
  }

  private symbolAttributes(symbol: Element): string {
    const attributes: string[] = [];
    let hasViewBox: boolean = false;
    let hasPaint: boolean = false;

    Array.from(symbol.attributes).forEach((attribute: Attr): void => {
      if (attribute.name === 'id') {
        return;
      }

      hasViewBox = hasViewBox || attribute.name === 'viewBox';
      hasPaint = hasPaint || attribute.name === 'fill' || attribute.name === 'stroke';
      attributes.push(`${attribute.name}="${attribute.value}"`);
    });

    if (!hasViewBox) {
      attributes.push(`viewBox="${ICON_DEFAULT_VIEW_BOX}"`);
    }

    if (!hasPaint) {
      attributes.push('fill="currentColor"');
    }

    return attributes.join(' ');
  }

  private cacheIcon(iconPath: string, icon: SafeHtml): void {
    this.iconCache.update((cache: ReadonlyMap<string, SafeHtml>): ReadonlyMap<string, SafeHtml> =>
      new Map<string, SafeHtml>(cache).set(iconPath, icon)
    );
  }

  private markSettled(source: string): void {
    this.settledSources.update((sources: ReadonlySet<string>): ReadonlySet<string> =>
      new Set<string>(sources).add(source)
    );
  }
}
