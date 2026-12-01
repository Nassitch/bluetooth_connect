import { AutoColorPipe } from './auto-color.pipe';

describe('AutoColorPipe', () => {
  const pipe: AutoColorPipe = new AutoColorPipe();

  it('create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('should return a color for a text starting with a digit', () => {
    expect(pipe.transform('42')).toBe('#fed7aa');
  });

  it('should return the fallback color for an empty text', () => {
    expect(pipe.transform('')).toBe('#e5e7eb');
  });
});
