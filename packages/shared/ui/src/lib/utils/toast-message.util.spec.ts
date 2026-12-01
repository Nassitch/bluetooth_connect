import { toastSegments } from './toast-message.util';

describe('toastSegments', () => {
  it('should keep plain text as a single segment', () => {
    expect(toastSegments('Saved.')).toEqual([{ text: 'Saved.', strong: false }]);
  });

  it('should split the emphasised parts', () => {
    expect(toastSegments('The plan <strong>Pro</strong> was deleted.')).toEqual([
      { text: 'The plan ', strong: false },
      { text: 'Pro', strong: true },
      { text: ' was deleted.', strong: false },
    ]);
  });

  it('should keep any other markup as raw text', () => {
    expect(toastSegments('<img src=x onerror=alert(1)>.pdf')).toEqual([
      { text: '<img src=x onerror=alert(1)>.pdf', strong: false },
    ]);
  });
});
