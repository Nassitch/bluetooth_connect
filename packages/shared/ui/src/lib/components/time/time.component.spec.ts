import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TimeComponent } from './time.component';

@Component({
  imports: [TimeComponent],
  template: `<time [uiTime]="value"></time>`,
})
class TimeHostComponent {
  public value: string | Date = '2026-10-19T08:30:00.000Z';
}

describe('TimeComponent', () => {
  let fixture: ComponentFixture<TimeHostComponent>;

  const timeElement = (): HTMLTimeElement =>
    fixture.nativeElement.querySelector('time') as HTMLTimeElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TimeHostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TimeHostComponent);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(timeElement()).toBeTruthy();
  });

  it('should expose the ISO value in the datetime attribute', () => {
    expect(timeElement().getAttribute('datetime')).toBe('2026-10-19T08:30:00.000Z');
  });

  it('should render the formatted date', () => {
    expect(timeElement().textContent?.trim()).toBe('19/10/2026');
  });
});
