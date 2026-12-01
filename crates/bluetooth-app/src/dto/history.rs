use bluetooth_core::storage::{KnownDevice, Observation};
use bluetooth_core::util::date::DateUtil;
use serde::{Deserialize, Serialize};

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct HistoryRequest {
    pub address: String,
    pub limit: u32,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct KnownDeviceDto {
    address: String,
    name: Option<String>,
    first_seen: String,
    last_seen: String,
    last_battery: Option<u8>,
    observation_count: u32,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ObservationDto {
    seen_at: String,
    connected: bool,
    rssi: Option<i16>,
    battery: Option<u8>,
    battery_left: Option<u8>,
    battery_right: Option<u8>,
    battery_case: Option<u8>,
}

impl From<KnownDevice> for KnownDeviceDto {
    fn from(device: KnownDevice) -> Self {
        Self {
            address: device.address.to_string(),
            name: device.name,
            first_seen: DateUtil::to_iso(&device.first_seen),
            last_seen: DateUtil::to_iso(&device.last_seen),
            last_battery: device.last_battery,
            observation_count: device.observation_count,
        }
    }
}

impl From<Observation> for ObservationDto {
    fn from(observation: Observation) -> Self {
        Self {
            seen_at: DateUtil::to_iso(&observation.seen_at),
            connected: observation.connected,
            rssi: observation.rssi,
            battery: observation.battery,
            battery_left: observation.battery_left,
            battery_right: observation.battery_right,
            battery_case: observation.battery_case,
        }
    }
}
