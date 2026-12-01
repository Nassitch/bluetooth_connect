#[cfg(target_os = "linux")]
mod bluez;
#[cfg(not(any(target_os = "linux", windows)))]
mod unsupported;
#[cfg(windows)]
mod winrt;

#[cfg(target_os = "linux")]
use bluez as platform;
#[cfg(not(any(target_os = "linux", windows)))]
use unsupported as platform;
#[cfg(windows)]
use winrt as platform;

use std::sync::mpsc::Sender;

use crate::CoreResult;
use crate::inventory;
use crate::model::{
    Advertisement, BluetoothAddress, DeviceDetails, DeviceInfo, InspectOptions, ScanOptions,
};

pub fn scan(options: &ScanOptions) -> CoreResult<Vec<DeviceInfo>> {
    let raw = platform::collect(options.duration)?;
    Ok(inventory::assemble(raw, options))
}

pub fn inspect(address: BluetoothAddress, options: &InspectOptions) -> CoreResult<DeviceDetails> {
    platform::inspect(address, options)
}

pub fn watch(sender: Sender<Advertisement>) -> CoreResult<()> {
    platform::watch(sender)
}
