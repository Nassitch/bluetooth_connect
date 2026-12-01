import { CarouselSlideDetail } from './carousel-slide-detail.interface';

export interface CarouselSlide {
  readonly step?: number;
  readonly title: string;
  readonly image?: string;
  readonly imageAlt?: string;
  readonly description?: string;
  readonly link?: string;
  readonly badge?: string;
  readonly details?: readonly CarouselSlideDetail[];
}
