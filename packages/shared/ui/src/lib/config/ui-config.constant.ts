import { PDFJS_DEFAULT_BASE_URL } from '../constants/pdfjs.constants';
import { UiConfig } from './ui-config.interface';

export const UI_DEFAULT_CONFIG: UiConfig = {
  iconBaseUrl: 'assets/icons',
  iconSpriteFile: 'sprite.svg',
  themeCookieName: 'theme',
  pdfjsBaseUrl: PDFJS_DEFAULT_BASE_URL,
  fileRules: {},
};
