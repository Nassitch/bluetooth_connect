import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InfoTooltipComponent } from './info-tooltip.component';

describe('InfoTooltipComponent', () => {
  let fixture: ComponentFixture<InfoTooltipComponent>;
  let component: InfoTooltipComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InfoTooltipComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(InfoTooltipComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('text', 'Information');
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should expose the text as accessible label', () => {
    const host: HTMLElement = fixture.nativeElement;
    expect(host.querySelector('[role="img"]')?.getAttribute('aria-label')).toBe('Information');
  });
});
