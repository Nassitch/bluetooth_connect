import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { IconComponent } from './icon.component';
import { ICON_SPRITE_VERSION } from '../../constants/icon-sprite.constant';

describe('IconComponent', () => {
  let component: IconComponent;
  let fixture: ComponentFixture<IconComponent>;
  let http: HttpTestingController;

  const root = (): HTMLElement => fixture.nativeElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IconComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(IconComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('iconName', 'check');
    fixture.detectChanges();
  });

  afterEach(() => {
    http.verify();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should reference the sprite symbol through a versioned use element', () => {
    const use: SVGUseElement | null = root().querySelector('svg > use');

    expect(use?.getAttribute('href')).toBe(
      `assets/icons/sprite.svg?v=${ICON_SPRITE_VERSION}#check`
    );
  });

  it('should render a sprite icon without any request nor spinner', () => {
    http.expectNone(() => true);

    expect(root().querySelector('ui-spinner')).toBeNull();
    expect(root().querySelector('span')).toBeNull();
  });

  it('should hide the icon from assistive technologies and keyboard focus', () => {
    const svg: SVGSVGElement | null = root().querySelector('svg');

    expect(fixture.debugElement.nativeElement.getAttribute('aria-hidden')).toBe('true');
    expect(svg?.getAttribute('focusable')).toBe('false');
  });

  it('should apply the size class and the colour to the svg', () => {
    fixture.componentRef.setInput('size', 'm');
    fixture.componentRef.setInput('color', 'var(--primary)');
    fixture.detectChanges();

    const svg: SVGSVGElement | null = root().querySelector('svg');

    expect(svg?.classList).toContain('size-6');
    expect(svg?.style.color).toBe('var(--primary)');
  });

  it('should follow the icon name', () => {
    fixture.componentRef.setInput('iconName', 'add');
    fixture.detectChanges();

    expect(root().querySelector('use')?.getAttribute('href')).toContain('#add');
  });

  it('should keep an empty placeholder of the icon size while a custom icon loads', () => {
    fixture.componentRef.setInput('custom', true);
    fixture.componentRef.setInput('iconName', 'share');
    fixture.componentRef.setInput('size', 'm');
    fixture.detectChanges();

    const placeholder: HTMLElement | null = root().querySelector('span');

    expect(root().querySelector('use')).toBeNull();
    expect(root().querySelector('ui-spinner')).toBeNull();
    expect(placeholder?.classList).toContain('size-6');
    expect(placeholder?.innerHTML).toBe('');

    http.expectOne('assets/icons/custom/share.svg').flush('<svg viewBox="0 0 24 24"></svg>');
    fixture.detectChanges();

    expect(placeholder?.querySelector('svg')).not.toBeNull();
  });
});
