import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NonNullableFormBuilder } from '@angular/forms';
import {
  SEARCH_FILTER_FORM_VALUE_FIXTURE,
  SEARCH_FILTERS_FIXTURE,
} from '../../../testing/filter.fixture';
import { FilterSearchCardComponent } from './filter-search-card.component';

describe('FilterSearchCardComponent', () => {
  let fixture: ComponentFixture<FilterSearchCardComponent<string>>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FilterSearchCardComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(FilterSearchCardComponent);
    fixture.componentRef.setInput(
      'form',
      TestBed.inject(NonNullableFormBuilder).group(SEARCH_FILTER_FORM_VALUE_FIXTURE)
    );
    fixture.componentRef.setInput('fields', SEARCH_FILTERS_FIXTURE);
    fixture.detectChanges();
  });

  it('should render one labelled input per search field', () => {
    const text: string = fixture.nativeElement.textContent;

    ['Reference', 'Name', 'Address', 'City'].forEach((label: string): void =>
      expect(text).toContain(label)
    );
    expect(fixture.nativeElement.querySelectorAll('input').length).toBe(4);
  });
});
