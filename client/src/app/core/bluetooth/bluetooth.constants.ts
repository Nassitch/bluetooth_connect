export const BLUETOOTH_COMMANDS = {
  scanDevices: 'scan_devices',
  inspectDevice: 'inspect_device',
  updateDevicePreference: 'update_device_preference',
  knownDevices: 'known_devices',
  deviceHistory: 'device_history',
  listSettings: 'list_settings',
  updateSetting: 'update_setting',
  airPodsStatus: 'airpods_status',
} as const;

export const BLUETOOTH_EVENTS = {
  airPodsChanged: 'airpods-changed',
} as const;
