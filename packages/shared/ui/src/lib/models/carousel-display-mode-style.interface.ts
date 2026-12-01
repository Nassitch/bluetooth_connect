import { CarouselStackLayer } from './carousel-stack-layer.interface';

export interface CarouselDisplayModeStyle {
  readonly layers: readonly CarouselStackLayer[];
  readonly viewport: string;
  readonly dragsNeighbors: boolean;
}
