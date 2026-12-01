import { Component, computed, input, InputSignal, Signal, signal, WritableSignal, inject } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { Observable } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { DateUtil } from '@crepuscule/core';
import { CalendarComponent } from '../../calendar/calendar.component';
import { IconComponent } from '../../icon/icon.component';
import { FILTER_ALL, FILTER_SEARCH_PANEL_ID } from '../../../constants/filter.constant';
import {
  ChoiceFilterDef,
  FilterChip,
  FilterDef,
  FilterForm,
  FilterFormValue,
  FilterPanelState,
  FilterTrigger,
  MultiChoiceFilterDef,
  SearchFilterDef,
} from '../../../models/filter.type';
import {
  clearedFilterEntries,
  filterChips,
  filterTriggers,
  isFilterActive,
  isSearchFilter,
  splitFilterList,
  toggleFilterListValue,
} from '../../../utils/filter.util';
import { FilterCheckCardComponent } from '../filter-check-card/filter-check-card.component';
import { FilterChipsComponent } from '../filter-chips/filter-chips.component';
import { FilterChoiceCardComponent } from '../filter-choice-card/filter-choice-card.component';
import { FilterPanelComponent } from '../filter-panel/filter-panel.component';
import { FilterSearchCardComponent } from '../filter-search-card/filter-search-card.component';
import { UiLabels } from '../../../config/ui-labels.interface';
import { UI_LABELS } from '../../../config/ui-labels.token';

@Component({
  selector: 'ui-filter-bar',
  imports: [
    ReactiveFormsModule,
    CalendarComponent,
    FilterCheckCardComponent,
    FilterChipsComponent,
    FilterChoiceCardComponent,
    FilterPanelComponent,
    FilterSearchCardComponent,
    IconComponent,
  ],
  templateUrl: './filter-bar.component.html',
  styleUrl: './filter-bar.component.css',
})
export class FilterBarComponent<K extends string> {
  protected readonly labels: UiLabels = inject<UiLabels>(UI_LABELS);

  public readonly form: InputSignal<FilterForm<K>> = input.required<FilterForm<K>>();
  public readonly filters: InputSignal<ReadonlyArray<FilterDef<K>>> =
    input.required<ReadonlyArray<FilterDef<K>>>();

  protected readonly searchPanelId: string = FILTER_SEARCH_PANEL_ID;
  protected readonly searchFilters: Signal<SearchFilterDef<K>[]> = computed(
    (): SearchFilterDef<K>[] => this.filters().filter(isSearchFilter)
  );
  protected readonly triggers: Signal<FilterTrigger[]> = computed((): FilterTrigger[] =>
    filterTriggers(this.filters())
  );

  private readonly formChange: Signal<Partial<FilterFormValue<K>> | undefined> = toSignal(
    toObservable(this.form).pipe(
      switchMap((form: FilterForm<K>): Observable<Partial<FilterFormValue<K>>> => form.valueChanges)
    )
  );
  private readonly formValue: Signal<FilterFormValue<K>> = computed((): FilterFormValue<K> => {
    this.formChange();
    return this.form().getRawValue();
  });

  protected readonly panel: WritableSignal<FilterPanelState | null> =
    signal<FilterPanelState | null>(null);
  protected readonly activeFilter: Signal<FilterDef<K> | undefined> = computed(
    (): FilterDef<K> | undefined =>
      this.filters().find((filter: FilterDef<K>): boolean => filter.key === this.panel()?.id)
  );
  protected readonly chips: Signal<FilterChip[]> = computed((): FilterChip[] =>
    filterChips(this.filters(), this.formValue())
  );
  protected readonly searchActive: Signal<boolean> = computed((): boolean =>
    this.searchFilters().some((filter: SearchFilterDef<K>): boolean =>
      isFilterActive(filter, this.formValue())
    )
  );

  protected isTriggerActive(trigger: FilterTrigger): boolean {
    return trigger.id === FILTER_SEARCH_PANEL_ID
      ? this.searchActive()
      : this.chips().some((chip: FilterChip): boolean => chip.id === trigger.id);
  }

  protected toggle(trigger: FilterTrigger, event: MouseEvent): void {
    const anchor: DOMRect = (event.currentTarget as HTMLElement).getBoundingClientRect();

    this.panel.update((panel: FilterPanelState | null): FilterPanelState | null =>
      panel?.id === trigger.id ? null : { id: trigger.id, anchor }
    );
  }

  protected closePanel(): void {
    this.panel.set(null);
  }

  protected removeChip(id: string): void {
    this.clear(this.filters().filter((filter: FilterDef<K>): boolean => filter.key === id));
  }

  protected value(key: K): string {
    return this.formValue()[key];
  }

  protected values(key: K): string[] {
    return splitFilterList(this.value(key));
  }

  protected toggleValue(filter: MultiChoiceFilterDef<K>, value: string): void {
    this.setValue(filter.key, toggleFilterListValue(this.value(filter.key), value));
  }

  protected activeDateKey(filter: ChoiceFilterDef<K>): K | null {
    return filter.dateKey && this.value(filter.key) !== FILTER_ALL ? filter.dateKey : null;
  }

  protected select(filter: ChoiceFilterDef<K>, value: string): void {
    this.setValue(filter.key, value);

    if (filter.dateKey && value !== FILTER_ALL && !this.value(filter.dateKey)) {
      this.setValue(filter.dateKey, DateUtil.toIsoDay());
    }
  }

  protected clear(filters: ReadonlyArray<FilterDef<K>>): void {
    clearedFilterEntries(filters).forEach(([key, value]: [K, string]): void =>
      this.setValue(key, value, false)
    );
    this.form().updateValueAndValidity();
  }

  protected reset(): void {
    this.clear(this.filters());
  }

  private setValue(key: K, value: string, emitEvent: boolean = true): void {
    this.form().controls[key].setValue(value, { emitEvent });
  }
}
