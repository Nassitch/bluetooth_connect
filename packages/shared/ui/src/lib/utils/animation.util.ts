export function animationsSettled(element: Element): Promise<void> {
  return Promise.allSettled(
    element
      .getAnimations({ subtree: true })
      .filter(
        (animation: Animation): boolean =>
          animation.effect?.getComputedTiming().iterations !== Infinity
      )
      .map((animation: Animation): Promise<Animation> => animation.finished)
  ).then((): void => undefined);
}
