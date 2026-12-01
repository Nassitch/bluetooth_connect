import { attachmentKind, mimetypeFromFilename } from './attachment.util';

describe('attachmentKind', () => {
  it('should classify images, videos and pdf documents by mimetype', () => {
    expect(attachmentKind('image/webp')).toBe('image');
    expect(attachmentKind('video/mp4')).toBe('video');
    expect(attachmentKind('application/pdf')).toBe('pdf');
  });

  it('should fall back to a generic document', () => {
    expect(attachmentKind('text/plain')).toBe('document');
    expect(attachmentKind('')).toBe('document');
  });
});

describe('mimetypeFromFilename', () => {
  it('should resolve the mimetype from a known extension', () => {
    expect(mimetypeFromFilename('facade.JPG')).toBe('image/jpeg');
    expect(mimetypeFromFilename('plan.pdf')).toBe('application/pdf');
  });

  it('should return an empty mimetype for unknown or missing extensions', () => {
    expect(mimetypeFromFilename('notes.txt')).toBe('');
    expect(mimetypeFromFilename('README')).toBe('');
  });
});
