import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Injectable({
  providedIn: 'root',
})
export class CookieService {
  private readonly isBrowser: boolean = isPlatformBrowser(inject(PLATFORM_ID));

  public get(key: string): string | null {
    if (!this.isBrowser) return null;
    const name: string = key + '=';
    const decodedCookie: string = decodeURIComponent(document.cookie);
    const cookies: string[] = decodedCookie.split(';');
    for (let cookie of cookies) {
      cookie = cookie.trim();
      if (cookie.indexOf(name) === 0) {
        return cookie.substring(name.length);
      }
    }
    return null;
  }

  public set(key: string, value: string, maxAge: number = 31536000): void {
    if (!this.isBrowser) return;
    document.cookie = `${key}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}`;
  }

  public remove(key: string): void {
    if (!this.isBrowser) return;
    document.cookie = `${key}=; path=/; max-age=0`;
  }
}
