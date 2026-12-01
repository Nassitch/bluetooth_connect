import { UiConfig } from './ui-config.interface';
import { UiLabelsOverride } from './ui-labels-override.interface';

export interface UiOptions extends Partial<UiConfig> {
  readonly labels?: UiLabelsOverride;
}
