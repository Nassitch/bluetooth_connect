import { Component, computed, input, InputSignal, Signal } from '@angular/core';
import {
  TextRevealLetter,
  TextRevealSegment,
  TextRevealText,
  TextRevealWord,
} from '../../models/text-reveal.type';
import {
  TEXT_REVEAL_LETTER_DURATION_MS,
  TEXT_REVEAL_STAGGER_MS,
  TEXT_REVEAL_WHITESPACE_PATTERN,
} from '../../constants/text-reveal.constant';

@Component({
  imports: [],
  selector: 'ui-text-reveal',
  templateUrl: './text-reveal.component.html',
  styleUrl: './text-reveal.component.css',
})
export class TextRevealComponent {
  public readonly text: InputSignal<TextRevealText> = input.required<TextRevealText>();
  public readonly stagger: InputSignal<number> = input<number>(TEXT_REVEAL_STAGGER_MS);
  public readonly delay: InputSignal<number> = input<number>(0);
  public readonly letterDuration: InputSignal<number> = input<number>(
    TEXT_REVEAL_LETTER_DURATION_MS
  );

  private readonly segments: Signal<readonly TextRevealSegment[]> = computed(
    (): readonly TextRevealSegment[] => {
      const text: TextRevealText = this.text();
      return typeof text === 'string' ? [{ text }] : text;
    }
  );

  protected readonly label: Signal<string> = computed((): string =>
    this.segments()
      .map((segment: TextRevealSegment): string => segment.text)
      .join('')
  );

  protected readonly words: Signal<TextRevealWord[]> = computed((): TextRevealWord[] => {
    const words: TextRevealWord[] = [];
    let letters: TextRevealLetter[] = [];
    let index: number = 0;

    for (const segment of this.segments()) {
      for (const char of segment.text) {
        if (!TEXT_REVEAL_WHITESPACE_PATTERN.test(char)) {
          letters.push({ char, index: index++, className: segment.className ?? '' });
          continue;
        }

        if (letters.length > 0) {
          words.push({ letters });
          letters = [];
        }
      }
    }

    if (letters.length > 0) words.push({ letters });
    return words;
  });

  public readonly totalDuration: Signal<number> = computed((): number => {
    const count: number = this.words().reduce(
      (sum: number, word: TextRevealWord): number => sum + word.letters.length,
      0
    );
    return this.delay() + Math.max(count - 1, 0) * this.stagger() + this.letterDuration();
  });
}
