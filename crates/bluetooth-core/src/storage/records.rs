use jiff::Timestamp;

use crate::model::BluetoothAddress;

#[derive(Debug, Clone)]
pub struct KnownDevice {
    pub address: BluetoothAddress,
    pub name: Option<String>,
    pub first_seen: Timestamp,
    pub last_seen: Timestamp,
    pub last_battery: Option<u8>,
    pub observation_count: u32,
}

#[derive(Debug, Clone)]
pub struct Observation {
    pub seen_at: Timestamp,
    pub connected: bool,
    pub rssi: Option<i16>,
    pub battery: Option<u8>,
    pub battery_left: Option<u8>,
    pub battery_right: Option<u8>,
    pub battery_case: Option<u8>,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct DevicePreference {
    pub address: BluetoothAddress,
    pub alias: Option<String>,
    pub favorite: bool,
}
