import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FILTER_PANEL_OFFSET_PX } from '../../../constants/filter.constant';
import { FilterPanelComponent } from './filter-panel.component';

describe('FilterPanelComponent', () => {
  let fixture: ComponentFixture<FilterPanelComponent>;
  let closed: number;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [FilterPanelComponent] }).compileComponents();

    fixture = TestBed.createComponent(FilterPanelComponent);
    fixture.componentRef.setInput('anchor', new DOMRect(40, 100, 120, 36));
    closed = 0;
    fixture.componentInstance.closed.subscribe((): void => {
      closed++;
    });
    fixture.detectChanges();
  });

  it('should be fixed right under its anchor', () => {
    const host: HTMLElement = fixture.nativeElement;

    expect(host.classList).toContain('fixed');
    expect(host.style.top).toBe(`${136 + FILTER_PANEL_OFFSET_PX}px`);
    expect(host.style.left).toBe('40px');
  });

  it('should size itself to its content within the viewport', () => {
    const host: HTMLElement = fixture.nativeElement;

    expect(host.classList).toContain('w-max');
    expect(host.style.width).toBe('');
    expect(host.style.maxWidth).toBe(
      `${document.documentElement.clientWidth - FILTER_PANEL_OFFSET_PX * 2}px`
    );
  });

  it('should close on an outside click but not on an inside one', () => {
    fixture.nativeElement.click();
    expect(closed).toBe(0);

    document.body.click();
    expect(closed).toBe(1);
  });

  it('should ignore clicks on a filter trigger', () => {
    const trigger: HTMLButtonElement = document.createElement('button');
    trigger.setAttribute('data-filter-trigger', '');
    document.body.appendChild(trigger);

    trigger.click();
    trigger.remove();

    expect(closed).toBe(0);
  });
});
