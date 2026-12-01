use std::fmt::Display;

use uuid::Uuid;

use super::BluetoothAddress;
use super::constants::{
    PROPERTY_AUTHENTICATED_SIGNED_WRITES, PROPERTY_BROADCAST, PROPERTY_EXTENDED_PROPERTIES,
    PROPERTY_INDICATE, PROPERTY_NOTIFY, PROPERTY_READ, PROPERTY_RELIABLE_WRITE,
    PROPERTY_WRITABLE_AUXILIARIES, PROPERTY_WRITE, PROPERTY_WRITE_WITHOUT_RESPONSE,
    WARNING_SEPARATOR,
};
use crate::bluetooth::DeviceIdentity;

#[derive(Debug, Clone, Copy)]
pub struct InspectOptions {
    pub read_values: bool,
}

#[derive(Debug, Clone)]
pub struct DeviceProperty {
    pub source: String,
    pub key: String,
    pub label: Option<&'static str>,
    pub value: String,
}

#[derive(Debug, Clone)]
pub struct SdpAttribute {
    pub id: u16,
    pub raw: Vec<u8>,
}

#[derive(Debug, Clone)]
pub struct SdpRecord {
    pub service: Uuid,
    pub attributes: Vec<SdpAttribute>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum CharacteristicProperty {
    Broadcast,
    Read,
    WriteWithoutResponse,
    Write,
    Notify,
    Indicate,
    AuthenticatedSignedWrites,
    ExtendedProperties,
    ReliableWrite,
    WritableAuxiliaries,
}

impl CharacteristicProperty {
    pub const fn code(self) -> &'static str {
        match self {
            Self::Broadcast => PROPERTY_BROADCAST,
            Self::Read => PROPERTY_READ,
            Self::WriteWithoutResponse => PROPERTY_WRITE_WITHOUT_RESPONSE,
            Self::Write => PROPERTY_WRITE,
            Self::Notify => PROPERTY_NOTIFY,
            Self::Indicate => PROPERTY_INDICATE,
            Self::AuthenticatedSignedWrites => PROPERTY_AUTHENTICATED_SIGNED_WRITES,
            Self::ExtendedProperties => PROPERTY_EXTENDED_PROPERTIES,
            Self::ReliableWrite => PROPERTY_RELIABLE_WRITE,
            Self::WritableAuxiliaries => PROPERTY_WRITABLE_AUXILIARIES,
        }
    }
}

#[derive(Debug, Clone)]
pub struct GattCharacteristic {
    pub uuid: Uuid,
    pub properties: Vec<CharacteristicProperty>,
    pub value: Option<Vec<u8>>,
}

#[derive(Debug, Clone)]
pub struct GattService {
    pub uuid: Uuid,
    pub characteristics: Vec<GattCharacteristic>,
}

#[derive(Debug, Clone)]
pub struct DeviceDetails {
    pub address: BluetoothAddress,
    pub name: Option<String>,
    pub identity: Option<DeviceIdentity>,
    pub product_version: Option<u16>,
    pub properties: Vec<DeviceProperty>,
    pub sdp_records: Vec<SdpRecord>,
    pub gatt_services: Vec<GattService>,
    pub warnings: Vec<String>,
}

impl DeviceDetails {
    pub fn new(address: BluetoothAddress) -> Self {
        Self {
            address,
            name: None,
            identity: None,
            product_version: None,
            properties: Vec::new(),
            sdp_records: Vec::new(),
            gatt_services: Vec::new(),
            warnings: Vec::new(),
        }
    }

    pub fn warn(&mut self, context: &str, error: impl Display) {
        self.warnings.push(format!("{context}{WARNING_SEPARATOR}{error}"));
    }

    pub fn add_property(
        &mut self,
        source: &str,
        key: &str,
        label: Option<&'static str>,
        value: Option<String>,
    ) {
        if let Some(value) = value.filter(|value| !value.is_empty()) {
            self.properties.push(DeviceProperty {
                source: source.to_owned(),
                key: key.to_owned(),
                label,
                value,
            });
        }
    }
}
