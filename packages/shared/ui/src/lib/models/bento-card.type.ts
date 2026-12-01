import { ButtonColorType } from './button-color.type';
import { IconType } from './icon-type.interface';
import { SizeType } from './size.type';

export type BentoCardSize = Extract<SizeType, 's' | 'l'>;

export interface BentoCardButton {
  label: string;
  icon?: IconType;
  color?: ButtonColorType;
  iconOnly?: boolean;
  ariaLabel?: string;
  disabled?: boolean;
}
