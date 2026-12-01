use uuid::Uuid;

use super::constants::{TRANSPORT_CLASSIC_CODE, TRANSPORT_LOW_ENERGY_CODE, UNKNOWN_DEVICE_NAME};
use super::{Advertisement, BluetoothAddress};
use crate::apple::AppleProximity;
use crate::bluetooth::{ClassOfDevice, DeviceIdentity};

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Transport {
    Classic,
    LowEnergy,
}

impl Transport {
    pub const fn code(self) -> &'static str {
        match self {
            Self::Classic => TRANSPORT_CLASSIC_CODE,
            Self::LowEnergy => TRANSPORT_LOW_ENERGY_CODE,
        }
    }

    pub fn from_code(code: &str) -> Self {
        match code {
            TRANSPORT_LOW_ENERGY_CODE => Self::LowEnergy,
            _ => Self::Classic,
        }
    }
}

#[derive(Debug, Clone)]
pub struct DeviceInfo {
    pub address: BluetoothAddress,
    pub name: Option<String>,
    pub transport: Transport,
    pub paired: bool,
    pub connected: bool,
    pub rssi: Option<i16>,
    pub battery_percent: Option<u8>,
    pub class_of_device: Option<ClassOfDevice>,
    pub identity: Option<DeviceIdentity>,
    pub services: Vec<Uuid>,
    pub apple: Option<AppleProximity>,
}

impl DeviceInfo {
    pub fn new(address: BluetoothAddress, transport: Transport) -> Self {
        Self {
            address,
            name: None,
            transport,
            paired: false,
            connected: false,
            rssi: None,
            battery_percent: None,
            class_of_device: None,
            identity: None,
            services: Vec::new(),
            apple: None,
        }
    }

    pub fn from_advertisement(advertisement: Advertisement, apple: Option<AppleProximity>) -> Self {
        Self {
            name: advertisement.name,
            rssi: advertisement.rssi,
            apple,
            ..Self::new(advertisement.address, Transport::LowEnergy)
        }
    }

    pub fn display_name(&self) -> &str {
        self.name.as_deref().unwrap_or(UNKNOWN_DEVICE_NAME)
    }

    pub const fn is_associated(&self) -> bool {
        self.paired || self.connected
    }

    pub fn matches_apple_model(&self, model_id: u16) -> bool {
        self.identity
            .is_some_and(|identity| identity.is_apple() && identity.product_id == model_id)
    }

    pub fn add_service(&mut self, service: Uuid) {
        if !self.services.contains(&service) {
            self.services.push(service);
        }
    }

    pub fn merge_battery(&mut self, level: u8) {
        self.battery_percent = Some(self.battery_percent.map_or(level, |current| current.max(level)));
    }

    pub fn absorb_advertisement(&mut self, advertisement: Advertisement, apple: Option<AppleProximity>) {
        self.rssi = advertisement.rssi.or(self.rssi);
        if self.name.is_none() {
            self.name = advertisement.name;
        }
        if apple.is_some() {
            self.apple = apple;
        }
    }

    pub fn accepts_proximity(&self, candidate: &AppleProximity) -> bool {
        self.apple
            .as_ref()
            .is_none_or(|current| candidate.signal > current.signal)
    }
}
