export type SpeechBubblePosition = 'below' | 'above';

export type SpeechBubbleTailAlign = 'start' | 'end';

export type SpeechBubbleSlot = 'notification' | 'pending-work';

export interface SpeechBubblePlacement {
  tail: string;
  origin: string;
}

export interface SpeechBubbleShift {
  bubble: number;
  tail: number;
}
