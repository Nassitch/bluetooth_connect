import { FormControl, FormGroup } from '@angular/forms';

export interface FilterOption {
  label: string;
  value: string;
}

export interface FilterChip {
  id: string;
  label: string;
  value: string;
}

export interface FilterTrigger<T extends string = string> {
  id: T;
  label: string;
}

export interface FilterPanelState<T extends string = string> {
  id: T;
  anchor: DOMRect;
}

export interface SearchFilterDef<K extends string = string> {
  kind: 'search';
  key: K;
  label: string;
  placeholder: string;
}

export interface ChoiceFilterDef<K extends string = string> {
  kind: 'choice';
  key: K;
  label: string;
  options: FilterOption[];
  dateKey?: K;
}

export interface MultiChoiceFilterDef<K extends string = string> {
  kind: 'multi';
  key: K;
  label: string;
  options: FilterOption[];
}

export type FilterDef<K extends string = string> =
  SearchFilterDef<K> | ChoiceFilterDef<K> | MultiChoiceFilterDef<K>;

export type FilterFormValue<K extends string = string> = Record<K, string>;

export type FilterForm<K extends string = string> = FormGroup<{ [P in K]: FormControl<string> }>;

export type FilterReader<K extends string = string> = (key: K) => string | null;
