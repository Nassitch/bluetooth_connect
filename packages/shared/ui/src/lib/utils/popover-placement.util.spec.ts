import { POPOVER_OVERLAY_GAP, POPOVER_VIEWPORT_MARGIN } from '../constants/overlay.constant';
import { PopoverPlacement, PopoverSize } from '../models/popover-placement.interface';
import { popoverPlacement } from './popover-placement.util';

const VIEWPORT: PopoverSize = { width: 1024, height: 600 };
const PANEL: PopoverSize = { width: 256, height: 200 };

function triggerAt(left: number, top: number): DOMRect {
  return new DOMRect(left, top, 32, 32);
}

describe('popoverPlacement', () => {
  it('should open below the trigger when there is room', () => {
    const placement: PopoverPlacement = popoverPlacement(
      triggerAt(100, 50),
      PANEL,
      VIEWPORT,
      'bottom',
      'start'
    );
    expect(placement.top).toBe(82 + POPOVER_OVERLAY_GAP);
    expect(placement.left).toBe(100);
  });

  it('should align the right edges when align is end', () => {
    const placement: PopoverPlacement = popoverPlacement(
      triggerAt(900, 50),
      PANEL,
      VIEWPORT,
      'bottom',
      'end'
    );
    expect(placement.left).toBe(932 - PANEL.width);
  });

  it('should flip above when the space below is too short', () => {
    const placement: PopoverPlacement = popoverPlacement(
      triggerAt(100, 500),
      PANEL,
      VIEWPORT,
      'bottom',
      'start'
    );
    expect(placement.top).toBe(500 - POPOVER_OVERLAY_GAP - PANEL.height);
  });

  it('should cap the height to the largest side when the panel fits nowhere', () => {
    const placement: PopoverPlacement = popoverPlacement(
      triggerAt(100, 50),
      { width: 256, height: 900 },
      VIEWPORT,
      'bottom',
      'start'
    );
    expect(placement.top).toBe(82 + POPOVER_OVERLAY_GAP);
    expect(placement.maxHeight).toBe(600 - 82 - POPOVER_OVERLAY_GAP - POPOVER_VIEWPORT_MARGIN);
  });

  it('should keep the panel inside the viewport horizontally', () => {
    const placement: PopoverPlacement = popoverPlacement(
      triggerAt(1000, 50),
      PANEL,
      VIEWPORT,
      'bottom',
      'start'
    );
    expect(placement.left).toBe(VIEWPORT.width - POPOVER_VIEWPORT_MARGIN - PANEL.width);
  });
});
