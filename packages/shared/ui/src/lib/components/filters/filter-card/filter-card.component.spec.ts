import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FilterCardComponent } from './filter-card.component';

describe('FilterCardComponent', () => {
  let fixture: ComponentFixture<FilterCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [FilterCardComponent] }).compileComponents();

    fixture = TestBed.createComponent(FilterCardComponent);
    fixture.componentRef.setInput('title', 'Pack');
  });

  it('should hide the clear action when nothing is selected', () => {
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Pack');
    expect(fixture.nativeElement.querySelector('button')).toBeNull();
  });

  it('should emit when the clear action is clicked', () => {
    let cleared: boolean = false;
    fixture.componentInstance.cleared.subscribe((): void => {
      cleared = true;
    });
    fixture.componentRef.setInput('clearable', true);
    fixture.detectChanges();

    fixture.nativeElement.querySelector('button').click();

    expect(cleared).toBeTrue();
  });
});
