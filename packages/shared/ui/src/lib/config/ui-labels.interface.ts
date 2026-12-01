import { UiErrorMessages } from './ui-error-messages.type';
import { UploadPhase } from '../models/upload-event.type';

export interface UiCommonLabels {
  readonly previous: string;
  readonly next: string;
  readonly continue: string;
  readonly yes: string;
  readonly no: string;
  readonly close: string;
  readonly edit: string;
  readonly remove: string;
  readonly removeItem: (label: string) => string;
  readonly clear: string;
  readonly clearAll: string;
  readonly clearField: string;
  readonly all: string;
  readonly search: string;
  readonly searchPlaceholder: string;
  readonly filterPlaceholder: string;
  readonly selectPlaceholder: string;
  readonly typeToSearch: string;
  readonly noOption: string;
  readonly noData: string;
  readonly noDataAvailable: string;
  readonly emptyDescription: string;
  readonly loading: string;
  readonly loadingData: string;
  readonly learnMore: string;
  readonly increment: string;
  readonly decrement: string;
  readonly tabs: string;
  readonly selectAll: string;
  readonly selectRow: string;
  readonly sortBy: (column: string) => string;
}

export interface UiNavigationLabels {
  readonly home: string;
  readonly breadcrumb: string;
  readonly step: (index: number) => string;
  readonly stepWithLabel: (index: number, label: string) => string;
  readonly stepOf: (current: number, total: number) => string;
}

export interface UiCalendarLabels {
  readonly open: string;
  readonly previousMonth: string;
  readonly nextMonth: string;
  readonly monthNames: readonly string[];
  readonly weekDays: readonly string[];
}

export interface UiCarouselLabels {
  readonly label: string;
  readonly pause: string;
  readonly resume: string;
  readonly slide: (index: number) => string;
}

export interface UiPaginationLabels {
  readonly showing: string;
  readonly to: string;
  readonly of: string;
  readonly results: string;
  readonly itemsPerPage: string;
}

export interface UiFilterLabels {
  readonly active: string;
  readonly referenceDate: string;
}

export interface UiPasswordLabels {
  readonly title: string;
  readonly minLength: (length: number) => string;
  readonly maxLength: (length: number) => string;
  readonly upperCase: string;
  readonly lowerCase: string;
  readonly numeric: string;
  readonly specialChar: string;
  readonly allowedChars: string;
  readonly show: string;
  readonly requirementMet: string;
  readonly requirementUnmet: string;
}

export interface UiFeedbackLabels {
  readonly copySuccess: string;
  readonly copyError: string;
  readonly rating: (stars: number, max: number) => string;
  readonly progress: (percent: number, completed: number, total: number) => string;
}

export interface UiThemeLabels {
  readonly light: string;
  readonly dark: string;
}

export interface UiUploadLabels {
  readonly browse: string;
  readonly dropFiles: string;
  readonly dropFile: string;
  readonly dropHere: (target: string) => string;
  readonly orDropHere: (target: string) => string;
  readonly phases: Readonly<Record<UploadPhase, string>>;
  readonly pending: string;
  readonly sent: string;
  readonly singleFileOnly: (name: string) => string;
  readonly fileRejected: (name: string, reason: string) => string;
  readonly unsupportedType: (allowedTypes: readonly string[]) => string;
  readonly tooLarge: (maxMegabytes: number) => string;
  readonly unsupportedFallback: string;
  readonly limitReached: (max: number, skipped: number) => string;
  readonly removeError: string;
  readonly sendError: (name: string) => string;
}

export interface UiAttachmentLabels {
  readonly details: string;
  readonly detailsTitle: string;
  readonly view: string;
  readonly download: string;
  readonly remove: string;
}

export interface UiImageViewerLabels {
  readonly previous: string;
  readonly next: string;
  readonly close: string;
}

export interface UiViewerLabels {
  readonly page: (indicator: string) => string;
  readonly pageLabel: (pageNumber: number) => string;
  readonly zoomIn: string;
  readonly zoomOut: string;
  readonly print: string;
  readonly printPreparing: (done: number, total: number) => string;
  readonly printError: string;
  readonly download: string;
  readonly loadError: string;
}

export interface UiDateLabels {
  readonly monthNamesLong: readonly string[];
  readonly dateTime: (day: number, month: string, year: number, time: string) => string;
}

export interface UiLabels {
  readonly common: UiCommonLabels;
  readonly navigation: UiNavigationLabels;
  readonly calendar: UiCalendarLabels;
  readonly carousel: UiCarouselLabels;
  readonly pagination: UiPaginationLabels;
  readonly filter: UiFilterLabels;
  readonly password: UiPasswordLabels;
  readonly feedback: UiFeedbackLabels;
  readonly theme: UiThemeLabels;
  readonly upload: UiUploadLabels;
  readonly attachment: UiAttachmentLabels;
  readonly imageViewer: UiImageViewerLabels;
  readonly viewer: UiViewerLabels;
  readonly date: UiDateLabels;
  readonly errors: UiErrorMessages;
  readonly fallbackError: string;
}
