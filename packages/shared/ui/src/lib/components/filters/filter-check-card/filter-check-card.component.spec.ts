import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FilterCheckCardComponent } from './filter-check-card.component';

describe('FilterCheckCardComponent', () => {
  let fixture: ComponentFixture<FilterCheckCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FilterCheckCardComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(FilterCheckCardComponent);
    fixture.componentRef.setInput('title', 'Assigné');
    fixture.componentRef.setInput('options', [
      { label: 'Non assigné', value: 'unassigned' },
      { label: 'Camille Durand', value: 'member-a' },
    ]);
    fixture.componentRef.setInput('values', ['member-a']);
    fixture.detectChanges();
  });

  it('should check only the selected options', () => {
    const boxes: HTMLElement[] = Array.from(
      fixture.nativeElement.querySelectorAll('[role="checkbox"]')
    );

    expect(
      boxes.map((box: HTMLElement): string | null => box.getAttribute('aria-checked'))
    ).toEqual(['false', 'true']);
  });

  it('should emit the toggled option', () => {
    let toggled: string = '';
    fixture.componentInstance.toggled.subscribe((value: string): void => {
      toggled = value;
    });

    fixture.nativeElement.querySelectorAll('[role="checkbox"]')[0].click();

    expect(toggled).toBe('unassigned');
  });
});
