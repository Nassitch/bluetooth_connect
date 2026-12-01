import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ShowcaseComponent } from './showcase.component';
import { provideShowcaseUi } from './config/showcase.providers';

describe('ShowcaseComponent', () => {
  let fixture: ComponentFixture<ShowcaseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShowcaseComponent],
      providers: [provideRouter([]), provideShowcaseUi()],
    }).compileComponents();

    fixture = TestBed.createComponent(ShowcaseComponent);
    await fixture.whenStable();
  });

  it('should render the library name', () => {
    expect(fixture.nativeElement.textContent).toContain('@crepuscule/ui');
  });
});
