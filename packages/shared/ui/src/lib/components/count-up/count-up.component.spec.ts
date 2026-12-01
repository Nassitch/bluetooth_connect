import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CountUpComponent } from './count-up.component';

describe('CountUpComponent', () => {
  let component: CountUpComponent;
  let fixture: ComponentFixture<CountUpComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CountUpComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CountUpComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('value', 1250);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should expose the final formatted value to assistive technologies', () => {
    const label: HTMLElement = fixture.nativeElement.querySelector('.sr-only');
    expect(label.textContent?.trim()).toBe(new Intl.NumberFormat('fr-FR').format(1250));
  });
});
