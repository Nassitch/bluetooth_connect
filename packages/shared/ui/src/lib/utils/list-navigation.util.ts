import { LIST_NAVIGATION_KEYS } from '../constants/list-navigation.constant';

export function isListNavigationKey(key: string): boolean {
  return LIST_NAVIGATION_KEYS.includes(key);
}

export function nextListIndex(key: string, current: number, count: number): number {
  if (count <= 0) {
    return -1;
  }
  switch (key) {
    case 'ArrowDown':
      return current < 0 ? 0 : (current + 1) % count;
    case 'ArrowUp':
      return current < 0 ? count - 1 : (current - 1 + count) % count;
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
    default:
      return current;
  }
}

export function compareDocumentOrder(first: Node, second: Node): number {
  if (first === second) {
    return 0;
  }
  return first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
}
