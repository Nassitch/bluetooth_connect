export interface UiFileRule {
  readonly type: string;
  readonly mimeTypes: readonly string[];
  readonly extensions: readonly string[];
  readonly maxSize: number;
}
