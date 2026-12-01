use std::env::consts::OS;
use std::time::Duration;

use crate::model::{BluetoothAddress, DeviceDetails, InspectOptions, RawScan};
use crate::{CoreError, CoreResult};

pub fn collect(_duration: Duration) -> CoreResult<RawScan> {
    Err(CoreError::UnsupportedPlatform(OS))
}

pub fn inspect(_address: BluetoothAddress, _options: &InspectOptions) -> CoreResult<DeviceDetails> {
    Err(CoreError::UnsupportedPlatform(OS))
}
