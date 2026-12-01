import type { CatalogEntry } from './catalog.type';

export function catalogLabels(catalog: readonly CatalogEntry[]): string[] {
  return catalog.map((entry: CatalogEntry): string => entry.label);
}

export function catalogEntry<T extends CatalogEntry>(
  catalog: readonly T[],
  code: number | null,
): T | undefined {
  return catalog.find((entry: T): boolean => entry.code === code);
}

export function catalogLabel(catalog: readonly CatalogEntry[], code: number | null): string {
  return catalogEntry(catalog, code)?.label ?? '';
}

export function catalogCode(catalog: readonly CatalogEntry[], label: string | null): number {
  if (!label) {
    return 0;
  }
  const normalized: string = label.trim().toLowerCase();
  return (
    catalog.find((entry: CatalogEntry): boolean => entry.label.toLowerCase() === normalized)
      ?.code ?? 0
  );
}
