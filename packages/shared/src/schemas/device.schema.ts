import { z } from 'zod';

export const transportSchema = z.enum(['classic', 'le']);

export const podStatusSchema = z.object({
  batteryPercent: z.number().int().min(0).max(100).nullable(),
  charging: z.boolean(),
});

export const appleProximitySchema = z.object({
  modelId: z.number().int(),
  modelName: z.string().nullable(),
  left: podStatusSchema,
  right: podStatusSchema,
  case: podStatusSchema,
  leftInEar: z.boolean(),
  rightInEar: z.boolean(),
  lidOpen: z.boolean().nullable(),
  rssi: z.number().int().nullable(),
});

export const airPodsStatusSchema = appleProximitySchema.nullable();

export const deviceClassSchema = z.object({
  raw: z.number().int(),
  major: z.string().nullable(),
  minor: z.string().nullable(),
  capabilities: z.array(z.string()),
});

export const deviceIdentitySchema = z.object({
  source: z.number().int(),
  vendorId: z.number().int(),
  productId: z.number().int(),
  vendorName: z.string().nullable(),
  productName: z.string().nullable(),
});

export const serviceSchema = z.object({
  uuid: z.string(),
  name: z.string().nullable(),
});

export const deviceSchema = z.object({
  address: z.string(),
  name: z.string(),
  transport: transportSchema,
  paired: z.boolean(),
  connected: z.boolean(),
  rssi: z.number().int().nullable(),
  batteryPercent: z.number().int().min(0).max(100).nullable(),
  deviceClass: deviceClassSchema.nullable(),
  identity: deviceIdentitySchema.nullable(),
  services: z.array(serviceSchema),
  apple: appleProximitySchema.nullable(),
  alias: z.string().nullable(),
  favorite: z.boolean(),
});

export const deviceListSchema = z.array(deviceSchema);

export const scanRequestSchema = z.object({
  durationSeconds: z.number().int().positive().nullable(),
  includeNearby: z.boolean().nullable(),
});

export type Transport = z.infer<typeof transportSchema>;
export type PodStatus = z.infer<typeof podStatusSchema>;
export type AppleProximity = z.infer<typeof appleProximitySchema>;
export type AirPodsStatus = z.infer<typeof airPodsStatusSchema>;
export type DeviceClass = z.infer<typeof deviceClassSchema>;
export type DeviceIdentity = z.infer<typeof deviceIdentitySchema>;
export type BluetoothService = z.infer<typeof serviceSchema>;
export type Device = z.infer<typeof deviceSchema>;
export type ScanRequest = z.infer<typeof scanRequestSchema>;
