import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChartSegment } from '../../models/chart-segment.interface';
import { DonutChartComponent } from './donut-chart.component';

describe('DonutChartComponent', () => {
  let fixture: ComponentFixture<DonutChartComponent>;

  const segments: ChartSegment[] = [
    { key: 'ready', label: 'Ready', value: 3, tone: 'green' },
    { key: 'processing', label: 'Processing', value: 1, tone: 'blue' },
    { key: 'cancelled', label: 'Cancelled', value: 0, tone: 'neutral' },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DonutChartComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DonutChartComponent);
    fixture.componentRef.setInput('segments', segments);
    fixture.componentRef.setInput('title', 'Dossiers');
    fixture.detectChanges();
  });

  it('should draw one arc per non-empty segment', () => {
    const arcs: NodeListOf<SVGCircleElement> = fixture.nativeElement.querySelectorAll(
      'circle[stroke-dasharray]'
    );

    expect(arcs.length).toBe(2);
  });

  it('should list every segment in the legend', () => {
    expect(fixture.nativeElement.querySelectorAll('li').length).toBe(3);
  });

  it('should describe the chart for screen readers', () => {
    const chart: HTMLElement = fixture.nativeElement.querySelector('[role="img"]');

    expect(chart.getAttribute('aria-label')).toBe('Dossiers — Ready : 3, Processing : 1');
  });
});
