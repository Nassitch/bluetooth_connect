import { signal, WritableSignal } from '@angular/core';
import { finalize, Subscription, take } from 'rxjs';
import { FileBlobLoader } from '../models/document-viewer.type';

export class BlobUrlCache<K> {
  private readonly urls: WritableSignal<ReadonlyMap<K, string>> = signal<ReadonlyMap<K, string>>(
    new Map<K, string>()
  );
  private readonly failures: WritableSignal<ReadonlySet<K>> = signal<ReadonlySet<K>>(
    new Set<K>()
  );
  private readonly pending: Map<K, Subscription> = new Map<K, Subscription>();

  public url(key: K): string | undefined {
    return this.urls().get(key);
  }

  public isSettled(key: K): boolean {
    return this.urls().has(key) || this.failures().has(key);
  }

  public load(key: K, loader: FileBlobLoader): void {
    if (this.pending.has(key) || this.isSettled(key)) {
      return;
    }
    const subscription: Subscription = loader()
      .pipe(
        take(1),
        finalize((): boolean => this.pending.delete(key))
      )
      .subscribe({
        next: (blob: Blob): void =>
          this.urls.update(
            (urls: ReadonlyMap<K, string>): ReadonlyMap<K, string> =>
              new Map<K, string>(urls).set(key, URL.createObjectURL(blob))
          ),
        error: (): void =>
          this.failures.update(
            (failures: ReadonlySet<K>): ReadonlySet<K> => new Set<K>(failures).add(key)
          ),
      });
    if (!subscription.closed) {
      this.pending.set(key, subscription);
    }
  }

  public clear(): void {
    this.pending.forEach((subscription: Subscription): void => subscription.unsubscribe());
    this.pending.clear();
    this.urls().forEach((url: string): void => URL.revokeObjectURL(url));
    this.urls.set(new Map<K, string>());
    this.failures.set(new Set<K>());
  }
}
