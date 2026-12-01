import { z } from 'zod';

export const updateStatusSchema = z.object({
  availableVersion: z.string().nullable(),
});

export const updateProgressSchema = z.discriminatedUnion('stage', [
  z.object({
    stage: z.literal('downloading'),
    downloaded: z.number().int().nonnegative(),
    total: z.number().int().positive().nullable(),
  }),
  z.object({
    stage: z.literal('installing'),
  }),
]);

export const installUpdateResultSchema = z.null();

export type UpdateStatus = z.infer<typeof updateStatusSchema>;
export type UpdateProgress = z.infer<typeof updateProgressSchema>;
