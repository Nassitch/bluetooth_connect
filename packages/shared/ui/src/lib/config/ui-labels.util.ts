import { UiLabels } from './ui-labels.interface';
import { UiLabelsOverride } from './ui-labels-override.interface';

export const mergeUiLabels = (base: UiLabels, override: UiLabelsOverride = {}): UiLabels => ({
  common: { ...base.common, ...override.common },
  navigation: { ...base.navigation, ...override.navigation },
  calendar: { ...base.calendar, ...override.calendar },
  carousel: { ...base.carousel, ...override.carousel },
  pagination: { ...base.pagination, ...override.pagination },
  filter: { ...base.filter, ...override.filter },
  password: { ...base.password, ...override.password },
  feedback: { ...base.feedback, ...override.feedback },
  theme: { ...base.theme, ...override.theme },
  upload: { ...base.upload, ...override.upload },
  attachment: { ...base.attachment, ...override.attachment },
  imageViewer: { ...base.imageViewer, ...override.imageViewer },
  viewer: { ...base.viewer, ...override.viewer },
  date: { ...base.date, ...override.date },
  errors: { ...base.errors, ...override.errors },
  fallbackError: override.fallbackError ?? base.fallbackError,
});
