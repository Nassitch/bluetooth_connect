import { Observable, of, Subject, throwError } from 'rxjs';
import { FileBlobLoader } from '../models/document-viewer.type';
import { BlobUrlCache } from './blob-url-cache.util';

describe('BlobUrlCache', () => {
  let cache: BlobUrlCache<string>;
  let loads: number;

  const loaderOf =
    (source: Observable<Blob>): FileBlobLoader =>
    (): Observable<Blob> => {
      loads++;
      return source;
    };

  beforeEach(() => {
    cache = new BlobUrlCache<string>();
    loads = 0;
  });

  afterEach(() => cache.clear());

  it('should expose an object url once the blob is loaded', () => {
    cache.load('facade', loaderOf(of(new Blob(['image']))));

    expect(cache.url('facade')).toMatch(/^blob:/);
    expect(cache.isSettled('facade')).toBeTrue();
  });

  it('should not load the same key twice, whether pending or loaded', () => {
    const pending: Subject<Blob> = new Subject<Blob>();
    cache.load('facade', loaderOf(pending));
    cache.load('facade', loaderOf(pending));
    expect(cache.isSettled('facade')).toBeFalse();

    pending.next(new Blob(['image']));
    cache.load('facade', loaderOf(pending));

    expect(loads).toBe(1);
  });

  it('should settle a failed key without url and without retrying it', () => {
    cache.load('facade', loaderOf(throwError((): Error => new Error('offline'))));
    cache.load('facade', loaderOf(of(new Blob(['image']))));

    expect(cache.isSettled('facade')).toBeTrue();
    expect(cache.url('facade')).toBeUndefined();
    expect(loads).toBe(1);
  });

  it('should revoke every url and cancel pending loads on clear', () => {
    const revoke: jasmine.Spy = spyOn(URL, 'revokeObjectURL').and.callThrough();
    const pending: Subject<Blob> = new Subject<Blob>();
    cache.load('facade', loaderOf(of(new Blob(['image']))));
    cache.load('garden', loaderOf(pending));
    const url: string | undefined = cache.url('facade');

    cache.clear();

    expect(revoke).toHaveBeenCalledOnceWith(url);
    expect(pending.observed).toBeFalse();
    expect(cache.url('facade')).toBeUndefined();
    expect(cache.isSettled('garden')).toBeFalse();
  });
});
