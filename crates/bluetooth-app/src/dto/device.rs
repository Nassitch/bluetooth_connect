use bluetooth_core::apple::{AppleProximity, PodStatus};
use bluetooth_core::bluetooth::{ClassOfDevice, DeviceIdentity, service_name};
use bluetooth_core::model::DeviceInfo;
use bluetooth_core::storage::DevicePreference;
use serde::{Deserialize, Serialize};

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ScanRequest {
    pub duration_seconds: Option<u64>,
    pub include_nearby: Option<bool>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PodStatusDto {
    battery_percent: Option<u8>,
    charging: bool,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AppleProximityDto {
    model_id: u16,
    model_name: Option<&'static str>,
    left: PodStatusDto,
    right: PodStatusDto,
    case: PodStatusDto,
    left_in_ear: bool,
    right_in_ear: bool,
    lid_open: Option<bool>,
    rssi: Option<i16>,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DeviceClassDto {
    raw: u32,
    major: Option<&'static str>,
    minor: Option<&'static str>,
    capabilities: Vec<&'static str>,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DeviceIdentityDto {
    source: u16,
    vendor_id: u16,
    product_id: u16,
    vendor_name: Option<&'static str>,
    product_name: Option<&'static str>,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ServiceDto {
    uuid: String,
    name: Option<&'static str>,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DeviceDto {
    address: String,
    name: String,
    transport: &'static str,
    paired: bool,
    connected: bool,
    rssi: Option<i16>,
    battery_percent: Option<u8>,
    device_class: Option<DeviceClassDto>,
    identity: Option<DeviceIdentityDto>,
    services: Vec<ServiceDto>,
    apple: Option<AppleProximityDto>,
    alias: Option<String>,
    favorite: bool,
}

impl From<PodStatus> for PodStatusDto {
    fn from(status: PodStatus) -> Self {
        Self {
            battery_percent: status.battery_percent,
            charging: status.charging,
        }
    }
}

impl From<&AppleProximity> for AppleProximityDto {
    fn from(proximity: &AppleProximity) -> Self {
        Self {
            model_id: proximity.model_id,
            model_name: proximity.model_name(),
            left: proximity.left.into(),
            right: proximity.right.into(),
            case: proximity.case.into(),
            left_in_ear: proximity.left_in_ear,
            right_in_ear: proximity.right_in_ear,
            lid_open: proximity.lid_open,
            rssi: proximity.signal,
        }
    }
}

impl From<ClassOfDevice> for DeviceClassDto {
    fn from(class: ClassOfDevice) -> Self {
        Self {
            raw: class.raw(),
            major: class.major_label(),
            minor: class.minor_label(),
            capabilities: class.service_labels(),
        }
    }
}

impl From<DeviceIdentity> for DeviceIdentityDto {
    fn from(identity: DeviceIdentity) -> Self {
        Self {
            source: identity.source.code(),
            vendor_id: identity.vendor_id,
            product_id: identity.product_id,
            vendor_name: identity.vendor_name(),
            product_name: identity.product_name(),
        }
    }
}

impl DeviceDto {
    pub fn new(device: &DeviceInfo, preference: Option<&DevicePreference>) -> Self {
        Self {
            address: device.address.to_string(),
            name: device.display_name().to_owned(),
            transport: device.transport.code(),
            paired: device.paired,
            connected: device.connected,
            rssi: device.rssi,
            battery_percent: device.battery_percent,
            device_class: device.class_of_device.map(Into::into),
            identity: device.identity.map(Into::into),
            services: device
                .services
                .iter()
                .map(|service| ServiceDto {
                    uuid: service.to_string(),
                    name: service_name(service),
                })
                .collect(),
            apple: device.apple.as_ref().map(Into::into),
            alias: preference.and_then(|preference| preference.alias.clone()),
            favorite: preference.is_some_and(|preference| preference.favorite),
        }
    }

    pub const fn is_favorite(&self) -> bool {
        self.favorite
    }
}
