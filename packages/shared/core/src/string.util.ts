export class StringUtil {
  private static readonly WHITESPACE_RUN_REGEX = /\s+/g;
  private static readonly PAIR_SIZE = 2;
  private static readonly DIACRITICS_REGEX = /[̀-ͯ]/g;
  private static readonly NON_SLUG_CHARACTERS_REGEX = /[^a-z0-9]+/g;
  private static readonly EDGE_DASHES_REGEX = /^-+|-+$/g;

  public static collapseWhitespace(value: string): string {
    return value.trim().replace(StringUtil.WHITESPACE_RUN_REGEX, ' ');
  }

  public static removeWhitespace(value: string): string {
    return value.replace(StringUtil.WHITESPACE_RUN_REGEX, '');
  }

  public static groupInPairs(value: string): string {
    const groups: string[] = [];
    for (let index = 0; index < value.length; index += StringUtil.PAIR_SIZE) {
      groups.push(value.slice(index, index + StringUtil.PAIR_SIZE));
    }
    return groups.join(' ');
  }

  public static slugify(value: string): string {
    return value
      .normalize('NFD')
      .replace(StringUtil.DIACRITICS_REGEX, '')
      .toLowerCase()
      .replace(StringUtil.NON_SLUG_CHARACTERS_REGEX, '-')
      .replace(StringUtil.EDGE_DASHES_REGEX, '');
  }

  public static normalizeForSearch(value: string): string {
    return StringUtil.collapseWhitespace(
      value.normalize('NFD').replace(StringUtil.DIACRITICS_REGEX, '').toLowerCase(),
    );
  }

  public static searchTerms(value: string): string[] {
    return StringUtil.normalizeForSearch(value)
      .split(' ')
      .filter((term: string): boolean => term.length > 0);
  }

  public static joinParts(parts: unknown[]): string {
    return parts
      .map((value: unknown): string => (value == null ? '' : String(value).trim()))
      .filter((part: string): boolean => part.length > 0)
      .join(' ');
  }

  public static excerpt(value: string, maxLength: number): string {
    const text: string = StringUtil.collapseWhitespace(value);
    return text.length > maxLength ? `${text.slice(0, maxLength).trimEnd()}…` : text;
  }

  public static toTitleCase(value: string): string {
    if (!value) return value;
    return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
  }
}
