import { Component, inject } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NonNullableFormBuilder } from '@angular/forms';
import { FILTER_ALL } from '../../../constants/filter.constant';
import { FilterDef, FilterForm } from '../../../models/filter.type';
import { FilterBarComponent } from './filter-bar.component';

type HostFilterKey = 'name' | 'status';

const HOST_FILTERS: ReadonlyArray<FilterDef<HostFilterKey>> = [
  { kind: 'search', key: 'name', label: 'Nom', placeholder: 'Nom' },
  {
    kind: 'choice',
    key: 'status',
    label: 'Statut',
    options: [
      { label: 'Tous', value: FILTER_ALL },
      { label: 'Actif', value: 'active' },
    ],
  },
];

@Component({
  imports: [FilterBarComponent],
  template: `<ui-filter-bar [form]="form" [filters]="filters" />`,
})
class FilterBarHostComponent {
  public readonly filters: ReadonlyArray<FilterDef<HostFilterKey>> = HOST_FILTERS;
  public readonly form: FilterForm<HostFilterKey> = inject<NonNullableFormBuilder>(
    NonNullableFormBuilder
  ).group({ name: 'Dupont', status: 'active' });
}

describe('FilterBarComponent', () => {
  let fixture: ComponentFixture<FilterBarHostComponent>;

  const triggers = (): HTMLButtonElement[] =>
    Array.from(fixture.nativeElement.querySelectorAll('[data-filter-trigger]'));

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FilterBarHostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(FilterBarHostComponent);
    fixture.detectChanges();
  });

  it('should render a search trigger followed by one trigger per choice filter', () => {
    const labels: string[] = triggers().map(
      (trigger: HTMLButtonElement): string => trigger.textContent?.trim() ?? ''
    );

    expect(labels).toEqual(['Recherche', 'Statut']);
  });

  it('should show the active filters as chips', () => {
    const text: string = fixture.nativeElement.querySelector('ui-filter-chips').textContent;

    expect(text).toContain('Nom : Dupont');
    expect(text).toContain('Statut : Actif');
  });

  it('should open the panel of the clicked trigger', () => {
    triggers()[1].click();
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('ui-filter-panel ui-filter-choice-card')
    ).not.toBeNull();
  });

  it('should reset every filter from the chips', () => {
    const buttons: HTMLButtonElement[] = Array.from(
      fixture.nativeElement.querySelectorAll('ui-filter-chips button')
    );
    buttons
      .find((button: HTMLButtonElement): boolean => button.textContent?.trim() === 'Tout effacer')
      ?.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.form.getRawValue()).toEqual({ name: '', status: FILTER_ALL });
    expect(fixture.nativeElement.querySelector('ui-filter-chips ul')).toBeNull();
  });
});
