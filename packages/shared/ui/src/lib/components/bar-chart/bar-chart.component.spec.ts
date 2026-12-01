import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BarChartGroup, BarChartSeries } from '../../models/bar-chart.interface';
import { BarChartComponent } from './bar-chart.component';

describe('BarChartComponent', () => {
  let fixture: ComponentFixture<BarChartComponent>;

  const series: BarChartSeries[] = [
    { key: 'created', label: 'Created', tone: 'blue' },
    { key: 'delivered', label: 'Delivered', tone: 'green' },
  ];

  const groups: BarChartGroup[] = [
    { key: '2026-10', label: 'oct.', values: [4, 2] },
    { key: '2026-11', label: 'nov.', values: [1, 0] },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BarChartComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BarChartComponent);
    fixture.componentRef.setInput('groups', groups);
    fixture.componentRef.setInput('series', series);
    fixture.componentRef.setInput('title', 'Activity');
    fixture.detectChanges();
  });

  it('should scale every bar against the highest value', () => {
    const bars: NodeListOf<HTMLElement> = fixture.nativeElement.querySelectorAll(
      '[role="img"] span[style]'
    );

    expect(bars.length).toBe(4);
    expect(bars[0].style.height).toBe('100%');
    expect(bars[1].style.height).toBe('50%');
    expect(bars[3].style.height).toBe('0%');
  });

  it('should describe every month for screen readers', () => {
    const chart: HTMLElement = fixture.nativeElement.querySelector('[role="img"]');

    expect(chart.getAttribute('aria-label')).toBe(
      'Activity — oct. : Created 4, Delivered 2 ; nov. : Created 1, Delivered 0'
    );
  });

  it('should render the series legend', () => {
    expect(fixture.nativeElement.querySelectorAll('li').length).toBe(2);
  });
});
