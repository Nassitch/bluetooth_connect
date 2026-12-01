export const resolveAssetUrl = (document: Document, path: string): string =>
  new URL(path, document.baseURI).href;
