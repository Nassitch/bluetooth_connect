import { Injectable } from '@angular/core';
import { VISIBILITY_DEFAULT_ROOT_MARGIN } from '../animations/animation.constants';
import { VisibilityWatch } from '../models/visibility-watch.interface';

@Injectable({
  providedIn: 'root',
})
export class VisibilityObserverService {
  private readonly observers: Map<string, IntersectionObserver> = new Map<
    string,
    IntersectionObserver
  >();
  private readonly watches: Map<Element, VisibilityWatch> = new Map<Element, VisibilityWatch>();

  public observeOnce(
    element: Element,
    onVisible: () => void,
    rootMargin: string = VISIBILITY_DEFAULT_ROOT_MARGIN
  ): () => void {
    this.unobserve(element);
    this.watches.set(element, { rootMargin, onVisible });
    this.observerFor(rootMargin).observe(element);
    return (): void => this.unobserve(element);
  }

  private observerFor(rootMargin: string): IntersectionObserver {
    const existing: IntersectionObserver | undefined = this.observers.get(rootMargin);
    if (existing) {
      return existing;
    }
    const observer: IntersectionObserver = new IntersectionObserver(
      (entries: IntersectionObserverEntry[]): void => this.onEntries(entries),
      { rootMargin }
    );
    this.observers.set(rootMargin, observer);
    return observer;
  }

  private onEntries(entries: IntersectionObserverEntry[]): void {
    entries
      .filter((entry: IntersectionObserverEntry): boolean => entry.isIntersecting)
      .forEach((entry: IntersectionObserverEntry): void => {
        const watch: VisibilityWatch | undefined = this.watches.get(entry.target);
        this.unobserve(entry.target);
        watch?.onVisible();
      });
  }

  private unobserve(element: Element): void {
    const watch: VisibilityWatch | undefined = this.watches.get(element);
    if (!watch) {
      return;
    }
    this.watches.delete(element);
    const observer: IntersectionObserver | undefined = this.observers.get(watch.rootMargin);
    observer?.unobserve(element);
    const stillUsed: boolean = Array.from(this.watches.values()).some(
      (other: VisibilityWatch): boolean => other.rootMargin === watch.rootMargin
    );
    if (observer && !stillUsed) {
      observer.disconnect();
      this.observers.delete(watch.rootMargin);
    }
  }
}
