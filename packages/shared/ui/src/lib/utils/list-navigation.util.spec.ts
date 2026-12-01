import { compareDocumentOrder, isListNavigationKey, nextListIndex } from './list-navigation.util';

describe('list navigation', () => {
  it('should recognise the arrow, home and end keys only', () => {
    expect(['ArrowDown', 'ArrowUp', 'Home', 'End'].every(isListNavigationKey)).toBeTrue();
    expect(isListNavigationKey('Enter')).toBeFalse();
  });

  it('should start from the edges when nothing is active', () => {
    expect(nextListIndex('ArrowDown', -1, 3)).toBe(0);
    expect(nextListIndex('ArrowUp', -1, 3)).toBe(2);
  });

  it('should wrap around both ends of the list', () => {
    expect(nextListIndex('ArrowDown', 2, 3)).toBe(0);
    expect(nextListIndex('ArrowUp', 0, 3)).toBe(2);
  });

  it('should jump to the first and last items', () => {
    expect(nextListIndex('Home', 1, 3)).toBe(0);
    expect(nextListIndex('End', 1, 3)).toBe(2);
  });

  it('should return no index for an empty list and keep it for other keys', () => {
    expect(nextListIndex('ArrowDown', -1, 0)).toBe(-1);
    expect(nextListIndex('Enter', 1, 3)).toBe(1);
  });

  it('should sort nodes in document order', () => {
    const parent: HTMLDivElement = document.createElement('div');
    const first: HTMLSpanElement = document.createElement('span');
    const second: HTMLSpanElement = document.createElement('span');
    parent.append(first, second);

    expect([second, first].sort(compareDocumentOrder)).toEqual([first, second]);
    expect(compareDocumentOrder(first, first)).toBe(0);
  });
});
