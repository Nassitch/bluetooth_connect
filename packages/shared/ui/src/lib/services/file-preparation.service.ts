import { DOCUMENT, inject, Injectable } from '@angular/core';
import {
  NORMALIZED_PHOTO_EXTENSION,
  NORMALIZED_PHOTO_MAX_DIMENSION,
  NORMALIZED_PHOTO_MIME_TYPE,
  NORMALIZED_PHOTO_QUALITY,
} from '../constants/upload.constant';
import { isCameraPhoto, resolveMimeType } from '../utils/file-type.util';

@Injectable({
  providedIn: 'root',
})
export class FilePreparationService {
  private readonly document: Document = inject<Document>(DOCUMENT);

  public async prepare(file: File): Promise<File> {
    const mimeType: string = resolveMimeType(file);

    const normalized: File | null = isCameraPhoto(mimeType)
      ? await this.normalizePhoto(file)
      : null;

    if (normalized) {
      return normalized;
    }

    return file.type === mimeType
      ? file
      : new File([file], file.name, { type: mimeType, lastModified: file.lastModified });
  }

  private async normalizePhoto(file: File): Promise<File | null> {
    const bitmap: ImageBitmap | null = await createImageBitmap(file, {
      imageOrientation: 'from-image',
    }).catch((): null => null);
    if (!bitmap) {
      return null;
    }

    const scale: number = Math.min(
      1,
      NORMALIZED_PHOTO_MAX_DIMENSION / Math.max(bitmap.width, bitmap.height)
    );
    const canvas: HTMLCanvasElement = this.document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);

    const context: CanvasRenderingContext2D | null = canvas.getContext('2d');
    if (!context) {
      bitmap.close();
      return null;
    }

    context.imageSmoothingQuality = 'high';
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();

    const blob: Blob | null = await new Promise<Blob | null>((resolve): void =>
      canvas.toBlob(resolve, NORMALIZED_PHOTO_MIME_TYPE, NORMALIZED_PHOTO_QUALITY)
    );
    if (!blob) {
      return null;
    }

    return new File([blob], this.renameAsNormalizedPhoto(file.name), {
      type: NORMALIZED_PHOTO_MIME_TYPE,
      lastModified: file.lastModified,
    });
  }

  private renameAsNormalizedPhoto(name: string): string {
    const dotIndex: number = name.lastIndexOf('.');
    const baseName: string = dotIndex > 0 ? name.slice(0, dotIndex) : name;

    return `${baseName}${NORMALIZED_PHOTO_EXTENSION}`;
  }
}
