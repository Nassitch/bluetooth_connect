import { FilenameParts } from '../models/filename-parts.interface';

export const splitFilename = (name: string): FilenameParts => {
  const dotIndex: number = name.lastIndexOf('.');

  return dotIndex > 0
    ? { base: name.slice(0, dotIndex), extension: name.slice(dotIndex) }
    : { base: name, extension: '' };
};
