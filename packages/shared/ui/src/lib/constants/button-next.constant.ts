import { ButtonNextDefaults } from '../models/button-next.interface';
import { ColorType } from '../models/color.type';

export const NEXT_BUTTON_COLOR: ColorType = 'accent';

export const NEXT_BUTTON_DEFAULTS: ButtonNextDefaults = {
  slide: 'forward',
  icon: { name: 'arrow-right', position: 'right' },
};
