import {
  SPEECH_BUBBLE_TAIL_FOOTPRINT,
  SPEECH_BUBBLE_VIEWPORT_MARGIN,
} from '../constants/speech-bubble.constant';
import { SpeechBubbleShift, SpeechBubbleTailAlign } from '../models/speech-bubble.type';
import { clamp } from './clamp.util';

export function speechBubbleShift(
  left: number,
  width: number,
  viewportWidth: number,
  tailAlign: SpeechBubbleTailAlign
): SpeechBubbleShift {
  const bubble: number =
    clamp(
      left,
      SPEECH_BUBBLE_VIEWPORT_MARGIN,
      Math.max(SPEECH_BUBBLE_VIEWPORT_MARGIN, viewportWidth - SPEECH_BUBBLE_VIEWPORT_MARGIN - width)
    ) - left;
  const tailRange: number = Math.max(0, width - SPEECH_BUBBLE_TAIL_FOOTPRINT);
  const tail: number =
    tailAlign === 'end' ? clamp(-bubble, -tailRange, 0) : clamp(-bubble, 0, tailRange);
  return { bubble, tail };
}
