use windows::Devices::Bluetooth::{BluetoothConnectionStatus, BluetoothDevice, BluetoothLEDevice};
use windows::Devices::Enumeration::DeviceInformation;
use windows::core::HSTRING;

use crate::CoreResult;
use crate::bluetooth::ClassOfDevice;
use crate::model::{BluetoothAddress, DeviceInfo, Transport};

pub fn paired_devices() -> CoreResult<Vec<DeviceInfo>> {
    let mut devices = open_paired(
        &BluetoothDevice::GetDeviceSelectorFromPairingState(true)?,
        |id| BluetoothDevice::FromIdAsync(id)?.join(),
        read_classic,
    )?;
    devices.extend(open_paired(
        &BluetoothLEDevice::GetDeviceSelectorFromPairingState(true)?,
        |id| BluetoothLEDevice::FromIdAsync(id)?.join(),
        read_low_energy,
    )?);
    Ok(devices)
}

fn open_paired<T>(
    selector: &HSTRING,
    open: impl Fn(&HSTRING) -> windows::core::Result<T>,
    read: impl Fn(&T) -> windows::core::Result<DeviceInfo>,
) -> CoreResult<Vec<DeviceInfo>> {
    let entries = DeviceInformation::FindAllAsyncAqsFilter(selector)?.join()?;
    Ok(entries
        .into_iter()
        .filter_map(|entry| entry.Id().and_then(|id| open(&id)).and_then(|device| read(&device)).ok())
        .collect())
}

fn read_classic(device: &BluetoothDevice) -> windows::core::Result<DeviceInfo> {
    let mut info = base_device(
        device.BluetoothAddress()?,
        device.Name()?,
        device.ConnectionStatus()?,
        Transport::Classic,
    );
    info.class_of_device = Some(ClassOfDevice::from_raw(device.ClassOfDevice()?.RawValue()?));
    Ok(info)
}

fn read_low_energy(device: &BluetoothLEDevice) -> windows::core::Result<DeviceInfo> {
    Ok(base_device(
        device.BluetoothAddress()?,
        device.Name()?,
        device.ConnectionStatus()?,
        Transport::LowEnergy,
    ))
}

fn base_device(
    address: u64,
    name: HSTRING,
    status: BluetoothConnectionStatus,
    transport: Transport,
) -> DeviceInfo {
    let mut info = DeviceInfo::new(BluetoothAddress::from_u64(address), transport);
    info.name = (!name.is_empty()).then(|| name.to_string_lossy());
    info.paired = true;
    info.connected = status == BluetoothConnectionStatus::Connected;
    info
}
