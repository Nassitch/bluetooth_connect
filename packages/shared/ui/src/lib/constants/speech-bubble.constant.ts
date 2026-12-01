import {
  SpeechBubblePlacement,
  SpeechBubbleShift,
  SpeechBubbleTailAlign,
  SpeechBubblePosition,
} from '../models/speech-bubble.type';

export const SPEECH_BUBBLE_PLACEMENTS: Readonly<
  Record<SpeechBubblePosition, Readonly<Record<SpeechBubbleTailAlign, SpeechBubblePlacement>>>
> = {
  below: {
    start: {
      tail: '-top-5.25 left-3 -scale-x-100',
      origin: 'origin-[calc(1.25rem+var(--speech-bubble-tail-shift))_-1.125rem]',
    },
    end: {
      tail: '-top-5.25 right-3',
      origin: 'origin-[calc(100%-1.25rem+var(--speech-bubble-tail-shift))_-1.125rem]',
    },
  },
  above: {
    start: {
      tail: '-bottom-5.25 left-3 -scale-100',
      origin: 'origin-[calc(1.25rem+var(--speech-bubble-tail-shift))_calc(100%+1.125rem)]',
    },
    end: {
      tail: '-bottom-5.25 right-3 -scale-y-100',
      origin: 'origin-[calc(100%-1.25rem+var(--speech-bubble-tail-shift))_calc(100%+1.125rem)]',
    },
  },
};

export const SPEECH_BUBBLE_VIEWPORT_MARGIN: number = 16;

export const SPEECH_BUBBLE_TAIL_FOOTPRINT: number = 60;

export const SPEECH_BUBBLE_NO_SHIFT: SpeechBubbleShift = { bubble: 0, tail: 0 };
