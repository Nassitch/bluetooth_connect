import { SizeType } from './size.type';

export interface IconType {
  name: string;
  position?: 'left' | 'right';
  color?: string;
  size?: SizeType;
  custom?: boolean;
}
