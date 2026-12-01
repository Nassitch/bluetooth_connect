import { ComponentFixture, TestBed } from '@angular/core/testing';

import { APPLICATION_TITLE } from '../../../app.constants';
import { Brand } from './brand';

describe('Brand', () => {
  let fixture: ComponentFixture<Brand>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Brand] }).compileComponents();
    fixture = TestBed.createComponent(Brand);
    await fixture.whenStable();
  });

  it('should render the application title', () => {
    expect((fixture.nativeElement as HTMLElement).textContent).toContain(APPLICATION_TITLE);
  });

  it('should render the logo', () => {
    expect((fixture.nativeElement as HTMLElement).querySelector('img')?.getAttribute('src')).toBe('logo.png');
  });
});
