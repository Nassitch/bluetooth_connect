import { Observable } from 'rxjs';
import { debounceTime, distinctUntilChanged, map, skip, startWith } from 'rxjs/operators';
import { DateUtil, QUERY_LIST_SEPARATOR } from '@crepuscule/core';
import {
  FILTER_ALL,
  FILTER_SEARCH_LABEL,
  FILTER_SEARCH_PANEL_ID,
  SEARCH_DEBOUNCE_MS,
} from '../constants/filter.constant';
import {
  ChoiceFilterDef,
  FilterChip,
  FilterDef,
  FilterForm,
  FilterFormValue,
  FilterOption,
  FilterReader,
  FilterTrigger,
  MultiChoiceFilterDef,
  SearchFilterDef,
} from '../models/filter.type';
import { formatCalendarDisplay } from './calendar-date.util';

export const filterText = (raw: string | null): string | undefined => raw?.trim() || undefined;

export const filterChoice = (raw: string | null): string | undefined =>
  raw && raw !== FILTER_ALL ? raw : undefined;

export const splitFilterList = (raw: string | null): string[] =>
  (raw ?? '')
    .split(QUERY_LIST_SEPARATOR)
    .map((value: string): string => value.trim())
    .filter(Boolean);

export const filterList = (raw: string | null): string[] | undefined => {
  const values: string[] = splitFilterList(raw);
  return values.length > 0 ? values : undefined;
};

export const joinFilterList = (values: readonly string[] | undefined): string =>
  values?.join(QUERY_LIST_SEPARATOR) ?? '';

export const toggleFilterListValue = (raw: string, value: string): string => {
  const values: string[] = splitFilterList(raw);

  return joinFilterList(
    values.includes(value)
      ? values.filter((current: string): boolean => current !== value)
      : [...values, value]
  );
};

export const isSearchFilter = <K extends string>(
  filter: FilterDef<K>
): filter is SearchFilterDef<K> => filter.kind === 'search';

export const isChoiceFilter = <K extends string>(
  filter: FilterDef<K>
): filter is ChoiceFilterDef<K> => filter.kind === 'choice';

export const isMultiChoiceFilter = <K extends string>(
  filter: FilterDef<K>
): filter is MultiChoiceFilterDef<K> => filter.kind === 'multi';

export const emptyFilterValue = (filter: FilterDef): string =>
  isChoiceFilter(filter) ? FILTER_ALL : '';

const filterKeys = <K extends string>(filter: FilterDef<K>): K[] =>
  isChoiceFilter(filter) && filter.dateKey ? [filter.key, filter.dateKey] : [filter.key];

export const clearedFilterEntries = <K extends string>(
  filters: ReadonlyArray<FilterDef<K>>
): [K, string][] =>
  filters.flatMap((filter: FilterDef<K>): [K, string][] =>
    filterKeys(filter).map((key: K): [K, string] => [
      key,
      key === filter.key ? emptyFilterValue(filter) : '',
    ])
  );

export const isFilterActive = (filter: FilterDef, value: FilterFormValue): boolean =>
  (value[filter.key] ?? '').trim() !== emptyFilterValue(filter);

const multiChoiceSummary = (options: FilterOption[], raw: string): string => {
  const values: string[] = splitFilterList(raw);

  return options
    .filter((option: FilterOption): boolean => values.includes(option.value))
    .map((option: FilterOption): string => option.label)
    .join(', ');
};

const choiceSummary = (filter: ChoiceFilterDef, value: FilterFormValue): string => {
  const label: string =
    filter.options.find((option: FilterOption): boolean => option.value === value[filter.key])
      ?.label ?? '';
  const date: Date | null = filter.dateKey
    ? DateUtil.parseIsoDate(value[filter.dateKey] ?? '')
    : null;

  return date ? `${label} · ${formatCalendarDisplay(date)}` : label;
};

const filterSummary = (filter: FilterDef, value: FilterFormValue): string => {
  if (isSearchFilter(filter)) return value[filter.key].trim();
  if (isMultiChoiceFilter(filter)) return multiChoiceSummary(filter.options, value[filter.key]);
  return choiceSummary(filter, value);
};

export const filterChips = (
  filters: ReadonlyArray<FilterDef>,
  value: FilterFormValue
): FilterChip[] =>
  filters
    .filter((filter: FilterDef): boolean => isFilterActive(filter, value))
    .map((filter: FilterDef): FilterChip => ({
      id: filter.key,
      label: filter.label,
      value: filterSummary(filter, value),
    }));

export const filterTriggers = (filters: ReadonlyArray<FilterDef>): FilterTrigger[] => [
  ...(filters.some(isSearchFilter)
    ? [{ id: FILTER_SEARCH_PANEL_ID, label: FILTER_SEARCH_LABEL }]
    : []),
  ...filters
    .filter((filter: FilterDef): boolean => !isSearchFilter(filter))
    .map((filter: FilterDef): FilterTrigger => ({ id: filter.key, label: filter.label })),
];

export const sameFilters = <T>(previous: T, current: T): boolean =>
  JSON.stringify(previous) === JSON.stringify(current);

export const filterReader =
  <K extends string>(form: FilterForm<K>): FilterReader<K> =>
  (key: K): string =>
    form.controls[key].value;

export const filterChanges = <K extends string, T>(
  form: FilterForm<K>,
  read: (reader: FilterReader<K>) => T
): Observable<T> =>
  form.valueChanges.pipe(
    debounceTime(SEARCH_DEBOUNCE_MS),
    map((): T => read(filterReader(form))),
    startWith(read(filterReader(form))),
    distinctUntilChanged(sameFilters),
    skip(1)
  );
