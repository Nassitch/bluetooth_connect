import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { IconService } from './icon.service';
import { ICON_SOLID_NAMES, ICON_SPRITE_VERSION } from '../constants/icon-sprite.constant';

describe('IconService', () => {
  let service: IconService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(IconService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should expose a sprite url versioned by its content', () => {
    expect(service.spriteUrl).toBe(`assets/icons/sprite.svg?v=${ICON_SPRITE_VERSION}`);
  });

  it('should resolve the solid variant from the generated list without loading the sprite', () => {
    const solidName: string = Array.from(ICON_SOLID_NAMES)[0];
    const baseName: string = solidName.replace(/-solid$/, '');

    expect(service.resolve(baseName, true)).toBe(solidName);
    expect(service.resolve(baseName, false)).toBe(baseName);
    http.expectNone(() => true);
  });

  it('should keep the plain name when no solid variant exists', () => {
    expect(service.resolve('no-such-icon', true)).toBe('no-such-icon');
  });

  it('should load a custom icon once and cache it', () => {
    service.load('custom/share');
    service.load('custom/share');

    expect(service.isPending('custom/share')).toBeTrue();
    http.expectOne('assets/icons/custom/share.svg').flush('<svg></svg>');

    expect(service.isPending('custom/share')).toBeFalse();
    expect(service.icons().has('custom/share')).toBeTrue();
  });
});
