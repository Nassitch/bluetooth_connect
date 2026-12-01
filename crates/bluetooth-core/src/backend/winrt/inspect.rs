use windows::Devices::Bluetooth::{BluetoothDevice, BluetoothLEDevice};
use windows::Devices::Enumeration::{DeviceInformation, DeviceInformationKind};
use windows::core::HSTRING;

use super::constants::{
    ASSOCIATION_PROPERTIES, ASSOCIATION_UNAVAILABLE, CLASSIC_SOURCE, CLASSIC_UNAVAILABLE,
    GATT_FAILURE, LOW_ENERGY_SOURCE, LOW_ENERGY_UNAVAILABLE, NODES_FAILURE, SDP_FAILURE,
    SECURE_CONNECTION_KEY, SECURE_CONNECTION_LABEL,
};
use super::properties::{describe_all, property_keys};
use super::{gatt, nodes, rfcomm};
use crate::CoreResult;
use crate::model::{BluetoothAddress, DeviceDetails, InspectOptions};

pub fn inspect(address: BluetoothAddress, options: &InspectOptions) -> CoreResult<DeviceDetails> {
    let mut details = DeviceDetails::new(address);
    let raw_address = address.to_u64();
    match BluetoothDevice::FromBluetoothAddressAsync(raw_address).and_then(|operation| operation.join()) {
        Ok(device) => {
            inspect_classic(&device, &mut details);
            device.Close().ok();
        }
        Err(error) => details.warn(CLASSIC_UNAVAILABLE, error.message()),
    }
    match BluetoothLEDevice::FromBluetoothAddressAsync(raw_address).and_then(|operation| operation.join()) {
        Ok(device) => {
            inspect_low_energy(&device, &mut details, options.read_values);
            device.Close().ok();
        }
        Err(error) => details.warn(LOW_ENERGY_UNAVAILABLE, error.message()),
    }
    if let Err(error) = nodes::read_device_nodes(address, &mut details) {
        details.warn(NODES_FAILURE, error);
    }
    Ok(details)
}

fn inspect_classic(device: &BluetoothDevice, details: &mut DeviceDetails) {
    remember_name(details, device.Name());
    details.add_property(
        CLASSIC_SOURCE,
        SECURE_CONNECTION_KEY,
        Some(SECURE_CONNECTION_LABEL),
        device.WasSecureConnectionUsedForPairing().ok().map(|secure| secure.to_string()),
    );
    describe_association(details, CLASSIC_SOURCE, device.DeviceId());
    if let Err(error) = rfcomm::read_sdp_records(device, details) {
        details.warn(SDP_FAILURE, error);
    }
}

fn inspect_low_energy(device: &BluetoothLEDevice, details: &mut DeviceDetails, read_values: bool) {
    remember_name(details, device.Name());
    describe_association(details, LOW_ENERGY_SOURCE, device.DeviceId());
    match gatt::read_gatt_services(device, read_values) {
        Ok(services) => details.gatt_services = services,
        Err(error) => details.warn(GATT_FAILURE, error),
    }
}

fn remember_name(details: &mut DeviceDetails, name: windows::core::Result<HSTRING>) {
    if details.name.is_none() {
        details.name = name
            .ok()
            .filter(|name| !name.is_empty())
            .map(|name| name.to_string_lossy());
    }
}

fn describe_association(details: &mut DeviceDetails, source: &str, id: windows::core::Result<HSTRING>) {
    let association = id.and_then(|id| {
        DeviceInformation::CreateFromIdAsyncWithKindAndAdditionalProperties(
            &id,
            &property_keys(ASSOCIATION_PROPERTIES),
            DeviceInformationKind::AssociationEndpoint,
        )?
        .join()
    });
    match association {
        Ok(info) => describe_all(details, source, &info),
        Err(error) => details.warn(ASSOCIATION_UNAVAILABLE, error.message()),
    }
}
