import { ColorType } from './color.type';

export type ButtonColorType = Exclude<ColorType, 'accent'>;
