import { z } from 'zod';

const percentSchema = z.number().int().min(0).max(100).nullable();

export const knownDeviceSchema = z.object({
  address: z.string(),
  name: z.string().nullable(),
  firstSeen: z.iso.datetime({ offset: true }),
  lastSeen: z.iso.datetime({ offset: true }),
  lastBattery: percentSchema,
  observationCount: z.number().int().nonnegative(),
});

export const knownDeviceListSchema = z.array(knownDeviceSchema);

export const observationSchema = z.object({
  seenAt: z.iso.datetime({ offset: true }),
  connected: z.boolean(),
  rssi: z.number().int().nullable(),
  battery: percentSchema,
  batteryLeft: percentSchema,
  batteryRight: percentSchema,
  batteryCase: percentSchema,
});

export const observationListSchema = z.array(observationSchema);

export const historyRequestSchema = z.object({
  address: z.string().min(1),
  limit: z.number().int().positive(),
});

export type KnownDevice = z.infer<typeof knownDeviceSchema>;
export type Observation = z.infer<typeof observationSchema>;
export type HistoryRequest = z.infer<typeof historyRequestSchema>;
