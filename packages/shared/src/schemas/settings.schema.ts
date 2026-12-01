import { z } from 'zod';

export const settingKeySchema = z.enum([
  'scan.duration',
  'scan.include_nearby',
  'scan.minimum_rssi',
  'history.retention_days',
  'inspection.read_values',
]);

export const settingSchema = z.object({
  key: settingKeySchema,
  value: z.string(),
  defaultValue: z.string(),
});

export const settingListSchema = z.array(settingSchema);

export const settingUpdateSchema = z.object({
  key: settingKeySchema,
  value: z.string().min(1),
});

export type SettingKey = z.infer<typeof settingKeySchema>;
export type Setting = z.infer<typeof settingSchema>;
export type SettingUpdate = z.infer<typeof settingUpdateSchema>;
