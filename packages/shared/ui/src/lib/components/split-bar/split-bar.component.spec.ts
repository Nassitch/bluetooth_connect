import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChartSegment } from '../../models/chart-segment.interface';
import { SplitBarComponent } from './split-bar.component';

describe('SplitBarComponent', () => {
  let fixture: ComponentFixture<SplitBarComponent>;

  const segments: ChartSegment[] = [
    { key: 'paid', label: 'Paid', value: 300, tone: 'green', display: '3 €' },
    { key: 'remaining', label: 'Remaining', value: 100, tone: 'yellow', display: '1 €' },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SplitBarComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SplitBarComponent);
    fixture.componentRef.setInput('segments', segments);
    fixture.componentRef.setInput('title', 'Payments');
    fixture.detectChanges();
  });

  it('should size each part according to its share', () => {
    const parts: NodeListOf<HTMLElement> =
      fixture.nativeElement.querySelectorAll('[role="img"] > span');

    expect(parts.length).toBe(2);
    expect(parts[0].style.width).toBe('75%');
    expect(parts[1].style.width).toBe('25%');
  });

  it('should show the formatted amounts in the legend', () => {
    const legend: string = fixture.nativeElement.querySelector('ul').textContent;

    expect(legend).toContain('3 €');
    expect(legend).toContain('1 €');
  });
});
