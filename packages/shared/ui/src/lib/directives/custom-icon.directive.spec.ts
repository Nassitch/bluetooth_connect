import { Component, signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { CustomIconDirective } from './custom-icon.directive';

@Component({
  imports: [CustomIconDirective],
  template: `<span [uiCustomIcon]="name()"></span>`,
})
class CustomIconHostComponent {
  public readonly name: WritableSignal<string> = signal<string>('share');
}

describe('CustomIconDirective', () => {
  let fixture: ComponentFixture<CustomIconHostComponent>;
  let http: HttpTestingController;

  const span = (): HTMLSpanElement => fixture.nativeElement.querySelector('span');

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CustomIconHostComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(CustomIconHostComponent);
    fixture.detectChanges();
  });

  afterEach(() => {
    http.verify();
  });

  it('should stay empty until the file arrives, then inject it', () => {
    expect(span().innerHTML).toBe('');

    http.expectOne('assets/icons/custom/share.svg').flush('<svg viewBox="0 0 24 24"></svg>');
    fixture.detectChanges();

    expect(span().querySelector('svg')).not.toBeNull();
  });

  it('should load the new file when the name changes', () => {
    http.expectOne('assets/icons/custom/share.svg').flush('<svg></svg>');

    fixture.componentInstance.name.set('link');
    fixture.detectChanges();

    http.expectOne('assets/icons/custom/link.svg').flush('<svg id="link"></svg>');
    fixture.detectChanges();

    expect(span().querySelector('#link')).not.toBeNull();
  });
});
