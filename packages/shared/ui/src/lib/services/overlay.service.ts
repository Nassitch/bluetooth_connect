import { afterNextRender, DOCUMENT, inject, Injectable, Injector } from '@angular/core';
import {
  OVERLAY_FOCUS_TARGET_SELECTOR,
  OVERLAY_FOCUSABLE_SELECTOR,
} from '../constants/overlay.constant';
import { OverlayEntry } from '../models/overlay-entry.interface';

@Injectable({ providedIn: 'root' })
export class OverlayService {
  private readonly document: Document = inject<Document>(DOCUMENT);
  private readonly injector: Injector = inject<Injector>(Injector);

  private readonly stack: OverlayEntry[] = [];
  private bodyOverflow: string = '';

  private readonly keydownListener: (event: KeyboardEvent) => void = (
    event: KeyboardEvent
  ): void => this.trapFocus(event);

  public open(host: HTMLElement): void {
    if (this.indexOf(host) !== -1) {
      return;
    }
    this.attach(host);
    if (!this.stack.length) {
      this.bodyOverflow = this.document.body.style.overflow;
      this.document.body.style.overflow = 'hidden';
      this.document.addEventListener('keydown', this.keydownListener);
    }
    const active: Element | null = this.document.activeElement;
    this.stack.push({ host, opener: active instanceof HTMLElement ? active : null });
    afterNextRender({ write: (): void => this.focusInitial(host) }, { injector: this.injector });
  }

  public close(host: HTMLElement): void {
    const index: number = this.indexOf(host);
    if (index === -1) {
      return;
    }
    const [entry]: OverlayEntry[] = this.stack.splice(index, 1);
    if (!this.stack.length) {
      this.document.body.style.overflow = this.bodyOverflow;
      this.document.removeEventListener('keydown', this.keydownListener);
    }
    if (entry.opener?.isConnected) {
      entry.opener.focus({ preventScroll: true });
    }
  }

  public dispose(host: HTMLElement): void {
    this.close(host);
    if (host.parentElement === this.document.body) {
      host.remove();
    }
  }

  public isTopmost(host: HTMLElement): boolean {
    return this.stack.at(-1)?.host === host;
  }

  private attach(host: HTMLElement): void {
    if (host.parentElement !== this.document.body) {
      this.document.body.appendChild(host);
    }
  }

  private indexOf(host: HTMLElement): number {
    return this.stack.findIndex((entry: OverlayEntry): boolean => entry.host === host);
  }

  private focusInitial(host: HTMLElement): void {
    if (this.indexOf(host) === -1) {
      return;
    }
    host
      .querySelector<HTMLElement>(OVERLAY_FOCUS_TARGET_SELECTOR)
      ?.focus({ preventScroll: true });
  }

  private trapFocus(event: KeyboardEvent): void {
    const host: HTMLElement | undefined = this.stack.at(-1)?.host;
    if (event.key !== 'Tab' || !host) {
      return;
    }
    const focusables: HTMLElement[] = Array.from(
      host.querySelectorAll<HTMLElement>(OVERLAY_FOCUSABLE_SELECTOR)
    );
    const first: HTMLElement | undefined = focusables.at(0);
    const last: HTMLElement | undefined = focusables.at(-1);
    if (!first || !last) {
      event.preventDefault();
      return;
    }
    const active: Element | null = this.document.activeElement;
    const outside: boolean = !host.contains(active);
    if (event.shiftKey && (outside || active === first)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (outside || active === last)) {
      event.preventDefault();
      first.focus();
    }
  }
}
