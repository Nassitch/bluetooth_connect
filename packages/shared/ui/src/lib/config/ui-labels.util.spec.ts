import { UI_LABELS_FR } from './ui-labels.constant';
import { UiLabels } from './ui-labels.interface';
import { mergeUiLabels } from './ui-labels.util';

describe('mergeUiLabels', () => {
  it('should return the base labels when no override is given', () => {
    expect(mergeUiLabels(UI_LABELS_FR)).toEqual(UI_LABELS_FR);
  });

  it('should override a single label and keep its siblings', () => {
    const labels: UiLabels = mergeUiLabels(UI_LABELS_FR, { common: { next: 'Next' } });

    expect(labels.common.next).toBe('Next');
    expect(labels.common.previous).toBe(UI_LABELS_FR.common.previous);
  });

  it('should append custom error messages to the defaults', () => {
    const labels: UiLabels = mergeUiLabels(UI_LABELS_FR, {
      errors: { siret: (): string => 'Invalid SIRET' },
    });

    expect(labels.errors['siret']?.(null)).toBe('Invalid SIRET');
    expect(labels.errors['required']).toBe(UI_LABELS_FR.errors['required']);
  });
});
