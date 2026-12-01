import { UiFileRule } from '../models/file-rule.interface';

export interface UiConfig {
  readonly iconBaseUrl: string;
  readonly iconSpriteFile: string;
  readonly themeCookieName: string;
  readonly pdfjsBaseUrl: string;
  readonly fileRules: Readonly<Record<string, UiFileRule>>;
}
