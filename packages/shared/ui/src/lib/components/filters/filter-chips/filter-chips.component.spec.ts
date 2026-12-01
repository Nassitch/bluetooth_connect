import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FilterChipsComponent } from './filter-chips.component';

describe('FilterChipsComponent', () => {
  let fixture: ComponentFixture<FilterChipsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [FilterChipsComponent] }).compileComponents();

    fixture = TestBed.createComponent(FilterChipsComponent);
  });

  it('should render nothing without active filter', () => {
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('ul')).toBeNull();
  });

  it('should emit the chip to remove and the reset request', () => {
    const removed: string[] = [];
    let reset: boolean = false;
    fixture.componentInstance.removed.subscribe((id: string): void => {
      removed.push(id);
    });
    fixture.componentInstance.resetAll.subscribe((): void => {
      reset = true;
    });
    fixture.componentRef.setInput('chips', [
      { id: 'city', label: 'Commune', value: 'lyon' },
      { id: 'packType', label: 'Pack', value: 'Essentiel' },
    ]);
    fixture.detectChanges();

    const buttons: HTMLButtonElement[] = Array.from(
      fixture.nativeElement.querySelectorAll('button')
    );
    buttons[1].click();
    buttons[2].click();

    expect(fixture.nativeElement.textContent).toContain('Commune : lyon');
    expect(buttons[1].getAttribute('aria-label')).toBe('Retirer le filtre Pack');
    expect(removed).toEqual(['packType']);
    expect(reset).toBeTrue();
  });
});
