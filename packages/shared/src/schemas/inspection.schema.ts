import { z } from 'zod';

import { deviceIdentitySchema } from './device.schema';

export const characteristicPropertySchema = z.enum([
  'broadcast',
  'read',
  'write-without-response',
  'write',
  'notify',
  'indicate',
  'authenticated-signed-writes',
  'extended-properties',
  'reliable-write',
  'writable-auxiliaries',
]);

export const devicePropertySchema = z.object({
  source: z.string(),
  key: z.string(),
  label: z.string().nullable(),
  value: z.string(),
});

export const sdpAttributeSchema = z.object({
  id: z.number().int().nonnegative(),
  name: z.string().nullable(),
  raw: z.string(),
  decoded: z.string().nullable(),
});

export const sdpProfileSchema = z.object({
  uuid: z.string(),
  name: z.string().nullable(),
  version: z.string(),
});

export const sdpRecordSchema = z.object({
  uuid: z.string(),
  name: z.string().nullable(),
  serviceName: z.string().nullable(),
  rfcommChannel: z.number().int().nonnegative().nullable(),
  profiles: z.array(sdpProfileSchema),
  attributes: z.array(sdpAttributeSchema),
});

export const gattCharacteristicSchema = z.object({
  uuid: z.string(),
  name: z.string().nullable(),
  properties: z.array(characteristicPropertySchema),
  raw: z.string().nullable(),
  decoded: z.string().nullable(),
});

export const gattServiceSchema = z.object({
  uuid: z.string(),
  name: z.string().nullable(),
  characteristics: z.array(gattCharacteristicSchema),
});

export const deviceDetailsSchema = z.object({
  address: z.string(),
  name: z.string().nullable(),
  identity: deviceIdentitySchema.nullable(),
  productVersion: z.string().nullable(),
  properties: z.array(devicePropertySchema),
  sdpRecords: z.array(sdpRecordSchema),
  gattServices: z.array(gattServiceSchema),
  warnings: z.array(z.string()),
  alias: z.string().nullable(),
  favorite: z.boolean(),
});

export const inspectRequestSchema = z.object({
  address: z.string().min(1),
});

export type CharacteristicProperty = z.infer<typeof characteristicPropertySchema>;
export type DeviceProperty = z.infer<typeof devicePropertySchema>;
export type SdpAttribute = z.infer<typeof sdpAttributeSchema>;
export type SdpProfile = z.infer<typeof sdpProfileSchema>;
export type SdpRecord = z.infer<typeof sdpRecordSchema>;
export type GattCharacteristic = z.infer<typeof gattCharacteristicSchema>;
export type GattService = z.infer<typeof gattServiceSchema>;
export type DeviceDetails = z.infer<typeof deviceDetailsSchema>;
export type InspectRequest = z.infer<typeof inspectRequestSchema>;
