import { POPOVER_OVERLAY_GAP, POPOVER_VIEWPORT_MARGIN } from '../constants/overlay.constant';
import { PopoverAlign } from '../models/popover-align.type';
import { PopoverPlacement, PopoverSize } from '../models/popover-placement.interface';
import { Position } from '../models/position.type';
import { clamp } from './clamp.util';

function keepsSide(size: number, ahead: number, behind: number): boolean {
  return size <= ahead || ahead >= behind;
}

function crossAxis(
  start: number,
  end: number,
  size: number,
  extent: number,
  align: PopoverAlign
): number {
  return clamp(
    align === 'end' ? end - size : start,
    POPOVER_VIEWPORT_MARGIN,
    Math.max(POPOVER_VIEWPORT_MARGIN, extent - POPOVER_VIEWPORT_MARGIN - size)
  );
}

export function popoverPlacement(
  trigger: DOMRect,
  panel: PopoverSize,
  viewport: PopoverSize,
  position: Position,
  align: PopoverAlign
): PopoverPlacement {
  const outer: number = POPOVER_OVERLAY_GAP + POPOVER_VIEWPORT_MARGIN;

  if (position === 'top' || position === 'bottom') {
    const below: number = Math.max(0, viewport.height - trigger.bottom - outer);
    const above: number = Math.max(0, trigger.top - outer);
    const opensDown: boolean =
      position === 'bottom'
        ? keepsSide(panel.height, below, above)
        : !keepsSide(panel.height, above, below);
    const maxHeight: number = opensDown ? below : above;
    const height: number = Math.min(panel.height, maxHeight);
    return {
      top: opensDown ? trigger.bottom + POPOVER_OVERLAY_GAP : trigger.top - POPOVER_OVERLAY_GAP - height,
      left: crossAxis(trigger.left, trigger.right, panel.width, viewport.width, align),
      maxHeight,
    };
  }

  const after: number = Math.max(0, viewport.width - trigger.right - outer);
  const before: number = Math.max(0, trigger.left - outer);
  const opensRight: boolean =
    position === 'right'
      ? keepsSide(panel.width, after, before)
      : !keepsSide(panel.width, before, after);
  const maxHeight: number = Math.max(0, viewport.height - POPOVER_VIEWPORT_MARGIN * 2);
  const height: number = Math.min(panel.height, maxHeight);
  return {
    top: crossAxis(trigger.top, trigger.bottom, height, viewport.height, align),
    left: opensRight
      ? trigger.right + POPOVER_OVERLAY_GAP
      : trigger.left - POPOVER_OVERLAY_GAP - panel.width,
    maxHeight,
  };
}
