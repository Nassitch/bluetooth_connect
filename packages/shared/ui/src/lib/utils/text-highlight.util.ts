import { TextSegment } from '../models/text-segment.interface';
import {
  DIACRITICS_PATTERN,
  QUERY_TOKEN_SEPARATOR,
  WORD_CHARACTER_PATTERN,
} from '../constants/text-highlight.constant';

const foldText = (text: string): string =>
  text.normalize('NFD').replace(DIACRITICS_PATTERN, '').toLowerCase();

const isWordStart = (folded: string, index: number): boolean =>
  index === 0 || !WORD_CHARACTER_PATTERN.test(folded[index - 1]);

const findWordStart = (folded: string, token: string, from: number): number => {
  for (let start: number = folded.indexOf(token, from); start !== -1;) {
    if (isWordStart(folded, start)) return start;
    start = folded.indexOf(token, start + 1);
  }
  return -1;
};

export const highlightMatches = (text: string, query: string): TextSegment[] => {
  const characters: string[] = [...text];
  const sourceIndexes: number[] = [];
  const folded: string = characters
    .map((character: string, index: number): string => {
      const foldedCharacter: string = foldText(character);
      sourceIndexes.push(...Array.from(foldedCharacter, (): number => index));
      return foldedCharacter;
    })
    .join('');

  const matched: boolean[] = characters.map((): boolean => false);
  let cursor: number = 0;
  foldText(query)
    .split(QUERY_TOKEN_SEPARATOR)
    .filter((token: string): boolean => token.length > 0)
    .forEach((token: string): void => {
      const following: number = findWordStart(folded, token, cursor);
      const start: number = following !== -1 ? following : findWordStart(folded, token, 0);
      if (start === -1) return;
      for (let offset: number = 0; offset < token.length; offset++) {
        matched[sourceIndexes[start + offset]] = true;
      }
      cursor = start + token.length;
    });

  return characters.reduce(
    (segments: TextSegment[], character: string, index: number): TextSegment[] => {
      const last: TextSegment | undefined = segments[segments.length - 1];
      if (last && last.match === matched[index]) {
        last.text += character;
      } else {
        segments.push({ text: character, match: matched[index] });
      }
      return segments;
    },
    []
  );
};
