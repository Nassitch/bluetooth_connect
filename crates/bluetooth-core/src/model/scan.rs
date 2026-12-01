use std::time::Duration;

use super::{BluetoothAddress, DeviceInfo};

#[derive(Debug, Clone, Copy)]
pub struct ScanOptions {
    pub duration: Duration,
    pub include_nearby: bool,
    pub minimum_rssi: i16,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct ManufacturerData {
    pub company_id: u16,
    pub payload: Vec<u8>,
}

#[derive(Debug, Clone)]
pub struct Advertisement {
    pub address: BluetoothAddress,
    pub name: Option<String>,
    pub rssi: Option<i16>,
    pub manufacturer_data: Vec<ManufacturerData>,
}

impl Advertisement {
    pub fn payload_for(&self, company_id: u16) -> Option<&[u8]> {
        self.manufacturer_data
            .iter()
            .find(|entry| entry.company_id == company_id)
            .map(|entry| entry.payload.as_slice())
    }

    pub fn merge(&mut self, incoming: Advertisement) {
        self.rssi = incoming.rssi.or(self.rssi);
        if incoming.name.is_some() {
            self.name = incoming.name;
        }
        for entry in incoming.manufacturer_data {
            match self
                .manufacturer_data
                .iter_mut()
                .find(|current| current.company_id == entry.company_id)
            {
                Some(current) => current.payload = entry.payload,
                None => self.manufacturer_data.push(entry),
            }
        }
    }
}

#[derive(Debug, Default)]
pub struct RawScan {
    pub devices: Vec<DeviceInfo>,
    pub advertisements: Vec<Advertisement>,
}
