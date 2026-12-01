import { ByteUtil, DateUtil } from '@crepuscule/core';
import { UiFileRule } from '@crepuscule/ui';

export const DEMO_FILE_PROFILES: Readonly<Record<'document' | 'image', readonly string[]>> = {
  document: ['document'],
  image: ['image'],
};

export const SHOWCASE_FILE_RULES: Readonly<Record<string, UiFileRule>> = {
  image: {
    type: 'image',
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    extensions: ['.jpg', '.jpeg', '.png', '.webp'],
    maxSize: ByteUtil.getMegabytes(10),
  },
  document: {
    type: 'document',
    mimeTypes: ['application/pdf'],
    extensions: ['.pdf'],
    maxSize: ByteUtil.getMegabytes(10),
  },
};

export const DEMO_LOADING_DELAY_MS: number = DateUtil.getExpirationDurationInSecondsMs(2);
