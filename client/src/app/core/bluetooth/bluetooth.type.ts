import { BLUETOOTH_COMMANDS } from './bluetooth.constants';

export type BluetoothCommand = (typeof BLUETOOTH_COMMANDS)[keyof typeof BLUETOOTH_COMMANDS];
