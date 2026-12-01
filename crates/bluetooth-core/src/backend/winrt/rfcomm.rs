use windows::Devices::Bluetooth::Rfcomm::RfcommDeviceService;
use windows::Devices::Bluetooth::{BluetoothCacheMode, BluetoothDevice, BluetoothError};

use super::buffer::read_bytes;
use super::constants::{BLUETOOTH_ERROR_CODE, SDP_ATTRIBUTES_FAILURE};
use super::guid::to_uuid;
use crate::model::{DeviceDetails, SdpAttribute, SdpRecord};
use crate::{CoreError, CoreResult};

pub fn read_sdp_records(device: &BluetoothDevice, details: &mut DeviceDetails) -> CoreResult<()> {
    let result = device
        .GetRfcommServicesWithCacheModeAsync(BluetoothCacheMode::Uncached)?
        .join()?;
    let error = result.Error()?;
    if error != BluetoothError::Success {
        return Err(CoreError::Bluetooth(format!("{BLUETOOTH_ERROR_CODE} {}", error.0)));
    }
    for service in result.Services()? {
        let uuid = to_uuid(service.ServiceId()?.Uuid()?);
        let attributes = read_attributes(&service).unwrap_or_else(|error| {
            details.warn(SDP_ATTRIBUTES_FAILURE, error.message());
            Vec::new()
        });
        details.sdp_records.push(SdpRecord { service: uuid, attributes });
        service.Close().ok();
    }
    Ok(())
}

fn read_attributes(service: &RfcommDeviceService) -> windows::core::Result<Vec<SdpAttribute>> {
    let raw = service
        .GetSdpRawAttributesWithCacheModeAsync(BluetoothCacheMode::Uncached)?
        .join()?;
    let mut attributes = Vec::new();
    for pair in raw {
        if let Ok(id) = u16::try_from(pair.Key()?) {
            attributes.push(SdpAttribute {
                id,
                raw: read_bytes(&pair.Value()?)?,
            });
        }
    }
    attributes.sort_by_key(|attribute| attribute.id);
    Ok(attributes)
}
