mod constants;
mod inspect;

use std::future::Future;
use std::sync::mpsc::Sender;
use std::time::Duration;

pub use self::inspect::inspect;

use bluer::{
    Adapter, AdapterEvent, AddressType, Device, DiscoveryFilter, DiscoveryTransport, Modalias, Session,
};
use futures::{StreamExt, pin_mut};
use tokio::time::{Instant, timeout_at};

use self::constants::{BLUETOOTH_MODALIAS_SOURCE, USB_MODALIAS_SOURCE};
use crate::bluetooth::{ClassOfDevice, DeviceIdentity, VendorIdSource};
use crate::model::{Advertisement, BluetoothAddress, DeviceInfo, ManufacturerData, RawScan, Transport};
use crate::{CoreError, CoreResult};

pub fn collect(duration: Duration) -> CoreResult<RawScan> {
    block_on(collect_async(duration))
}

pub fn watch(sender: Sender<Advertisement>) -> CoreResult<()> {
    block_on(watch_async(sender))
}

fn block_on<T>(future: impl Future<Output = CoreResult<T>>) -> CoreResult<T> {
    tokio::runtime::Builder::new_current_thread()
        .enable_all()
        .build()?
        .block_on(future)
}

async fn powered_adapter() -> CoreResult<Adapter> {
    let session = Session::new().await?;
    let adapter = session.default_adapter().await?;
    if !adapter.is_powered().await? {
        return Err(CoreError::AdapterPoweredOff);
    }
    Ok(adapter)
}

async fn collect_async(duration: Duration) -> CoreResult<RawScan> {
    let adapter = powered_adapter().await?;
    discover(&adapter, duration).await?;
    let mut scan = RawScan::default();
    for address in adapter.device_addresses().await? {
        let device = adapter.device(address)?;
        if let Some(advertisement) = read_advertisement(&device).await? {
            scan.advertisements.push(advertisement);
        }
        scan.devices.push(read_device(&device).await?);
    }
    Ok(scan)
}

async fn watch_async(sender: Sender<Advertisement>) -> CoreResult<()> {
    let adapter = powered_adapter().await?;
    adapter
        .set_discovery_filter(DiscoveryFilter {
            transport: DiscoveryTransport::Le,
            duplicate_data: true,
            ..DiscoveryFilter::default()
        })
        .await?;
    let events = adapter.discover_devices_with_changes().await?;
    pin_mut!(events);
    while let Some(event) = events.next().await {
        let AdapterEvent::DeviceAdded(address) = event else {
            continue;
        };
        let Ok(Some(advertisement)) = read_advertisement(&adapter.device(address)?).await else {
            continue;
        };
        if sender.send(advertisement).is_err() {
            break;
        }
    }
    Ok(())
}

async fn discover(adapter: &Adapter, duration: Duration) -> CoreResult<()> {
    let events = adapter.discover_devices().await?;
    pin_mut!(events);
    let deadline = Instant::now() + duration;
    while let Ok(Some(_)) = timeout_at(deadline, events.next()).await {}
    Ok(())
}

async fn read_device(device: &Device) -> CoreResult<DeviceInfo> {
    let transport = match device.address_type().await? {
        AddressType::BrEdr => Transport::Classic,
        AddressType::LePublic | AddressType::LeRandom => Transport::LowEnergy,
    };
    let mut info = DeviceInfo::new(BluetoothAddress::from_bytes(device.address().0), transport);
    info.name = device.name().await?;
    info.paired = device.is_paired().await?;
    info.connected = device.is_connected().await?;
    info.rssi = device.rssi().await?;
    info.battery_percent = device.battery_percentage().await?;
    info.class_of_device = device.class().await?.map(ClassOfDevice::from_raw);
    info.identity = device.modalias().await?.as_ref().map(identity);
    let mut services: Vec<_> = device.uuids().await?.unwrap_or_default().into_iter().collect();
    services.sort();
    info.services = services;
    Ok(info)
}

async fn read_advertisement(device: &Device) -> CoreResult<Option<Advertisement>> {
    let manufacturer_data: Vec<ManufacturerData> = device
        .manufacturer_data()
        .await?
        .unwrap_or_default()
        .into_iter()
        .map(|(company_id, payload)| ManufacturerData { company_id, payload })
        .collect();
    if manufacturer_data.is_empty() {
        return Ok(None);
    }
    Ok(Some(Advertisement {
        address: BluetoothAddress::from_bytes(device.address().0),
        name: device.name().await?,
        rssi: device.rssi().await?,
        manufacturer_data,
    }))
}

fn identity(modalias: &Modalias) -> DeviceIdentity {
    DeviceIdentity {
        source: modalias_source(&modalias.source),
        vendor_id: modalias.vendor as u16,
        product_id: modalias.product as u16,
    }
}

fn modalias_source(source: &str) -> VendorIdSource {
    match source {
        BLUETOOTH_MODALIAS_SOURCE => VendorIdSource::BluetoothSig,
        USB_MODALIAS_SOURCE => VendorIdSource::Usb,
        _ => VendorIdSource::Unknown(0),
    }
}
