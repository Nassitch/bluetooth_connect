import { UiErrorMessages } from './ui-error-messages.type';
import {
  UiCalendarLabels,
  UiCarouselLabels,
  UiCommonLabels,
  UiFeedbackLabels,
  UiFilterLabels,
  UiNavigationLabels,
  UiPaginationLabels,
  UiPasswordLabels,
  UiThemeLabels,
  UiUploadLabels,
  UiAttachmentLabels,
  UiImageViewerLabels,
  UiViewerLabels,
  UiDateLabels,
} from './ui-labels.interface';

export interface UiLabelsOverride {
  readonly common?: Partial<UiCommonLabels>;
  readonly navigation?: Partial<UiNavigationLabels>;
  readonly calendar?: Partial<UiCalendarLabels>;
  readonly carousel?: Partial<UiCarouselLabels>;
  readonly pagination?: Partial<UiPaginationLabels>;
  readonly filter?: Partial<UiFilterLabels>;
  readonly password?: Partial<UiPasswordLabels>;
  readonly feedback?: Partial<UiFeedbackLabels>;
  readonly theme?: Partial<UiThemeLabels>;
  readonly upload?: Partial<UiUploadLabels>;
  readonly attachment?: Partial<UiAttachmentLabels>;
  readonly imageViewer?: Partial<UiImageViewerLabels>;
  readonly viewer?: Partial<UiViewerLabels>;
  readonly date?: Partial<UiDateLabels>;
  readonly errors?: UiErrorMessages;
  readonly fallbackError?: string;
}
