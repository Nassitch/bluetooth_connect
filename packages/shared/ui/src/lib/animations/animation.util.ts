import { SlideTransitionDirection, SlideTransitionPhase } from './animation.type';

export class AnimationUtil {
  public static createSkeletonArray(count: number): number[] {
    return Array.from({ length: count });
  }

  public static easeOutQuad(progress: number): number {
    return progress >= 1 ? 1 : 1 - Math.pow(1 - progress, 2);
  }

  public static slideClass(
    phase: SlideTransitionPhase,
    direction: SlideTransitionDirection
  ): string {
    if (phase === 'exiting') {
      return direction === 'forward' ? 'card-slide-out-left' : 'card-slide-out-right';
    }

    if (phase === 'entering') {
      return direction === 'forward' ? 'card-slide-in-right' : 'card-slide-in-left';
    }

    return '';
  }

  public static viewCoverProgress(rect: DOMRect, viewportHeight: number): number {
    return Math.min(Math.max((viewportHeight - rect.top) / (viewportHeight + rect.height), 0), 1);
  }
}
