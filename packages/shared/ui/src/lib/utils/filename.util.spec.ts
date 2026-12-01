import { splitFilename } from './filename.util';

describe('splitFilename', () => {
  it('should split the base name from the extension', () => {
    expect(splitFilename('facade.sud.webp')).toEqual({ base: 'facade.sud', extension: '.webp' });
  });

  it('should keep names without extension whole', () => {
    expect(splitFilename('README')).toEqual({ base: 'README', extension: '' });
    expect(splitFilename('.env')).toEqual({ base: '.env', extension: '' });
  });
});
