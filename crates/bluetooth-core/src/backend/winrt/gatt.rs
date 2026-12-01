use windows::Devices::Bluetooth::GenericAttributeProfile::{
    GattCharacteristic as WinGattCharacteristic, GattCharacteristicProperties,
    GattCommunicationStatus, GattDeviceService,
};
use windows::Devices::Bluetooth::{BluetoothCacheMode, BluetoothLEDevice};

use super::buffer::read_bytes;
use super::constants::{CHARACTERISTIC_PROPERTY_FLAGS, GATT_STATUS_CODE};
use super::guid::to_uuid;
use crate::model::{GattCharacteristic, GattService};
use crate::{CoreError, CoreResult};

pub fn read_gatt_services(device: &BluetoothLEDevice, read_values: bool) -> CoreResult<Vec<GattService>> {
    let result = device
        .GetGattServicesWithCacheModeAsync(BluetoothCacheMode::Uncached)?
        .join()?;
    ensure_success(result.Status()?)?;
    let mut services = Vec::new();
    for service in result.Services()? {
        let read = read_service(&service, read_values);
        service.Close().ok();
        services.push(read?);
    }
    Ok(services)
}

fn read_service(service: &GattDeviceService, read_values: bool) -> CoreResult<GattService> {
    let result = service
        .GetCharacteristicsWithCacheModeAsync(BluetoothCacheMode::Uncached)?
        .join()?;
    ensure_success(result.Status()?)?;
    let characteristics = result
        .Characteristics()?
        .into_iter()
        .map(|characteristic| read_characteristic(&characteristic, read_values))
        .collect::<CoreResult<Vec<GattCharacteristic>>>()?;
    Ok(GattService {
        uuid: to_uuid(service.Uuid()?),
        characteristics,
    })
}

fn read_characteristic(characteristic: &WinGattCharacteristic, read_values: bool) -> CoreResult<GattCharacteristic> {
    let flags = characteristic.CharacteristicProperties()?;
    let readable = flags.contains(GattCharacteristicProperties::Read);
    Ok(GattCharacteristic {
        uuid: to_uuid(characteristic.Uuid()?),
        properties: CHARACTERISTIC_PROPERTY_FLAGS
            .iter()
            .filter(|(flag, _)| flags.contains(*flag))
            .map(|(_, property)| *property)
            .collect(),
        value: (read_values && readable)
            .then(|| read_value(characteristic))
            .flatten(),
    })
}

fn read_value(characteristic: &WinGattCharacteristic) -> Option<Vec<u8>> {
    let result = characteristic
        .ReadValueWithCacheModeAsync(BluetoothCacheMode::Uncached)
        .ok()?
        .join()
        .ok()?;
    (result.Status().ok()? == GattCommunicationStatus::Success)
        .then(|| result.Value().ok())
        .flatten()
        .and_then(|buffer| read_bytes(&buffer).ok())
}

fn ensure_success(status: GattCommunicationStatus) -> CoreResult<()> {
    (status == GattCommunicationStatus::Success)
        .then_some(())
        .ok_or_else(|| CoreError::Bluetooth(format!("{GATT_STATUS_CODE} {}", status.0)))
}
