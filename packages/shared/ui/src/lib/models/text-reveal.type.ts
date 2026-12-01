export type TextRevealText = string | readonly TextRevealSegment[];

export interface TextRevealSegment {
  text: string;
  className?: string;
}

export interface TextRevealLetter {
  char: string;
  index: number;
  className: string;
}

export interface TextRevealWord {
  letters: TextRevealLetter[];
}
