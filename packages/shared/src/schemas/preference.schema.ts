import { z } from 'zod';

import { ALIAS_MAX_LENGTH } from './preference.constants';

export const devicePreferenceSchema = z.object({
  address: z.string(),
  alias: z.string().nullable(),
  favorite: z.boolean(),
});

export const preferenceUpdateSchema = z.object({
  address: z.string().min(1),
  alias: z.string().max(ALIAS_MAX_LENGTH).nullable(),
  favorite: z.boolean(),
});

export type DevicePreference = z.infer<typeof devicePreferenceSchema>;
export type PreferenceUpdate = z.infer<typeof preferenceUpdateSchema>;
