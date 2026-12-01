import {
  SPEECH_BUBBLE_TAIL_FOOTPRINT,
  SPEECH_BUBBLE_VIEWPORT_MARGIN,
} from '../constants/speech-bubble.constant';
import { SpeechBubbleShift } from '../models/speech-bubble.type';
import { speechBubbleShift } from './speech-bubble-shift.util';

const VIEWPORT_WIDTH: number = 375;
const BUBBLE_WIDTH: number = 288;

describe('speechBubbleShift', () => {
  it('should not move a bubble that fits inside the viewport', () => {
    const shift: SpeechBubbleShift = speechBubbleShift(40, BUBBLE_WIDTH, VIEWPORT_WIDTH, 'end');
    expect(shift).toEqual({ bubble: 0, tail: 0 });
  });

  it('should push a bubble overflowing on the left back inside and keep its end tail on target', () => {
    const shift: SpeechBubbleShift = speechBubbleShift(-60, BUBBLE_WIDTH, VIEWPORT_WIDTH, 'end');
    expect(shift.bubble).toBe(SPEECH_BUBBLE_VIEWPORT_MARGIN + 60);
    expect(shift.tail).toBe(-shift.bubble);
  });

  it('should pull a bubble overflowing on the right back inside and keep its start tail on target', () => {
    const shift: SpeechBubbleShift = speechBubbleShift(200, BUBBLE_WIDTH, VIEWPORT_WIDTH, 'start');
    expect(shift.bubble).toBe(VIEWPORT_WIDTH - SPEECH_BUBBLE_VIEWPORT_MARGIN - BUBBLE_WIDTH - 200);
    expect(shift.tail).toBe(-shift.bubble);
  });

  it('should keep the tail inside the bubble when the shift exceeds its width', () => {
    const shift: SpeechBubbleShift = speechBubbleShift(-500, BUBBLE_WIDTH, VIEWPORT_WIDTH, 'end');
    expect(shift.tail).toBe(-(BUBBLE_WIDTH - SPEECH_BUBBLE_TAIL_FOOTPRINT));
  });

  it('should not move the tail away from its anchored side', () => {
    const shift: SpeechBubbleShift = speechBubbleShift(200, BUBBLE_WIDTH, VIEWPORT_WIDTH, 'end');
    expect(shift.tail).toBe(0);
  });
});
