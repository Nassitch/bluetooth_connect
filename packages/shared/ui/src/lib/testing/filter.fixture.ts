import { SearchFilterDef } from '../models/filter.type';

export type SearchFixtureKey = 'reference' | 'name' | 'address' | 'city';

export const SEARCH_FILTERS_FIXTURE: ReadonlyArray<SearchFilterDef<SearchFixtureKey>> = [
  { kind: 'search', key: 'reference', label: 'Reference', placeholder: 'REF-0000' },
  { kind: 'search', key: 'name', label: 'Name', placeholder: 'First or last name' },
  { kind: 'search', key: 'address', label: 'Address', placeholder: 'Street' },
  { kind: 'search', key: 'city', label: 'City', placeholder: 'City or postcode' },
];

export const SEARCH_FILTER_FORM_VALUE_FIXTURE: Readonly<Record<SearchFixtureKey, string>> = {
  reference: '',
  name: '',
  address: '',
  city: '',
};
