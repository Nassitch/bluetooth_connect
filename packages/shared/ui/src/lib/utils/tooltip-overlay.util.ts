import { Renderer2 } from '@angular/core';
import {
  TOOLTIP_ENTER_ANIMATION_DURATION_MS,
  TOOLTIP_ENTER_ANIMATION_OFFSET,
  TOOLTIP_HOST_OFFSET,
  TOOLTIP_MIN_WIDTH,
  TOOLTIP_STYLES,
  TOOLTIP_VIEWPORT_MARGIN,
} from '../constants/tooltip-overlay.constant';
import { Position } from '../models/position.type';

export function createTooltipElement(
  renderer: Renderer2,
  document: Document,
  text: string,
  id: string
): HTMLElement {
  const element: HTMLElement = renderer.createElement('div');
  renderer.addClass(element, 'tooltip');
  renderer.setProperty(element, 'textContent', text);
  Object.entries(TOOLTIP_STYLES).forEach(([property, value]: [string, string]): void =>
    renderer.setStyle(element, property, value)
  );
  renderer.setAttribute(element, 'role', 'tooltip');
  renderer.setAttribute(element, 'id', id);
  renderer.appendChild(document.body, element);

  return element;
}

export function animateTooltipEnter(element: HTMLElement): void {
  element.animate(
    [
      { opacity: 0.5, transform: `translateY(${TOOLTIP_ENTER_ANIMATION_OFFSET}px)` },
      { opacity: 1, transform: 'translateY(0)' },
    ],
    { duration: TOOLTIP_ENTER_ANIMATION_DURATION_MS, easing: 'ease-out' }
  );
}

export function positionTooltip(
  renderer: Renderer2,
  document: Document,
  element: HTMLElement,
  host: HTMLElement,
  position: Position
): void {
  const hostRect: DOMRect = host.getBoundingClientRect();
  const viewportWidth: number = document.documentElement.clientWidth;
  const viewportHeight: number = document.documentElement.clientHeight;

  const availableWidth: number =
    position === 'left'
      ? hostRect.left - TOOLTIP_HOST_OFFSET - TOOLTIP_VIEWPORT_MARGIN
      : position === 'right'
        ? viewportWidth - hostRect.right - TOOLTIP_HOST_OFFSET - TOOLTIP_VIEWPORT_MARGIN
        : viewportWidth - 2 * TOOLTIP_VIEWPORT_MARGIN;

  renderer.setStyle(element, 'max-width', `${Math.max(availableWidth, TOOLTIP_MIN_WIDTH)}px`);

  const tooltipRect: DOMRect = element.getBoundingClientRect();

  let top: number = 0;
  let left: number = 0;

  switch (position) {
    case 'top':
      top = hostRect.top - tooltipRect.height - TOOLTIP_HOST_OFFSET;
      left = hostRect.left + (hostRect.width - tooltipRect.width) / 2;
      break;
    case 'bottom':
      top = hostRect.bottom + TOOLTIP_HOST_OFFSET;
      left = hostRect.left + (hostRect.width - tooltipRect.width) / 2;
      break;
    case 'left':
      top = hostRect.top + (hostRect.height - tooltipRect.height) / 2;
      left = hostRect.left - tooltipRect.width - TOOLTIP_HOST_OFFSET;
      break;
    case 'right':
      top = hostRect.top + (hostRect.height - tooltipRect.height) / 2;
      left = hostRect.right + TOOLTIP_HOST_OFFSET;
      break;
  }

  const clampedLeft: number = Math.min(
    Math.max(left, TOOLTIP_VIEWPORT_MARGIN),
    viewportWidth - tooltipRect.width - TOOLTIP_VIEWPORT_MARGIN
  );
  const clampedTop: number = Math.min(
    Math.max(top, TOOLTIP_VIEWPORT_MARGIN),
    viewportHeight - tooltipRect.height - TOOLTIP_VIEWPORT_MARGIN
  );

  renderer.setStyle(element, 'top', `${clampedTop}px`);
  renderer.setStyle(element, 'left', `${clampedLeft}px`);
}

export function linkTooltipDescription(
  renderer: Renderer2,
  host: HTMLElement,
  text: string,
  id: string,
  linked: boolean
): void {
  if (host.getAttribute('aria-label') === text) {
    return;
  }
  const ids: string[] = (host.getAttribute('aria-describedby') ?? '')
    .split(' ')
    .filter((describedId: string): boolean => !!describedId && describedId !== id);
  if (linked) {
    ids.push(id);
  }
  if (ids.length) {
    renderer.setAttribute(host, 'aria-describedby', ids.join(' '));
  } else {
    renderer.removeAttribute(host, 'aria-describedby');
  }
}
