import { AirPodsStatus } from '@bluetooth-connect/shared';

import { BLUETOOTH_COMMANDS } from './bluetooth.constants';

export type BluetoothCommand = (typeof BLUETOOTH_COMMANDS)[keyof typeof BLUETOOTH_COMMANDS];

export type AirPodsListener = (status: AirPodsStatus) => void;
