use bluer::Device;
use bluer::gatt::CharacteristicFlags;
use bluer::gatt::remote::Service;

use super::constants::{
    BLUEZ_SOURCE, ENTRY_SEPARATOR, GATT_FAILURE, PROPERTY_LABELS, SDP_NOTICE, SDP_NOTICE_CONTEXT,
};
use super::{block_on, identity, powered_adapter};
use crate::CoreResult;
use crate::model::{
    BluetoothAddress, CharacteristicProperty, DeviceDetails, GattCharacteristic, GattService,
    InspectOptions, SdpRecord,
};
use crate::util::bytes::BytesUtil;
use crate::util::lookup::lookup;

pub fn inspect(address: BluetoothAddress, options: &InspectOptions) -> CoreResult<DeviceDetails> {
    block_on(inspect_async(address, *options))
}

async fn inspect_async(address: BluetoothAddress, options: InspectOptions) -> CoreResult<DeviceDetails> {
    let adapter = powered_adapter().await?;
    let device = adapter.device(bluer::Address(address.bytes()))?;
    let mut details = DeviceDetails::new(address);
    details.name = device.name().await?;
    let modalias = device.modalias().await?;
    details.identity = modalias.as_ref().map(identity);
    details.product_version = modalias.as_ref().and_then(|value| u16::try_from(value.device).ok());
    describe(&device, &mut details).await?;
    let mut services: Vec<_> = device.uuids().await?.unwrap_or_default().into_iter().collect();
    services.sort();
    details.sdp_records = services
        .into_iter()
        .map(|service| SdpRecord { service, attributes: Vec::new() })
        .collect();
    details.warn(SDP_NOTICE_CONTEXT, SDP_NOTICE);
    if device.is_connected().await? {
        match read_gatt(&device, options.read_values).await {
            Ok(services) => details.gatt_services = services,
            Err(error) => details.warn(GATT_FAILURE, error),
        }
    }
    Ok(details)
}

fn push(details: &mut DeviceDetails, key: &'static str, value: Option<String>) {
    details.add_property(BLUEZ_SOURCE, key, lookup(PROPERTY_LABELS, key), value);
}

async fn describe(device: &Device, details: &mut DeviceDetails) -> CoreResult<()> {
    push(details, "Alias", Some(device.alias().await?));
    push(details, "Icon", device.icon().await?);
    push(details, "Appearance", device.appearance().await?.map(|value| format!("0x{value:04X}")));
    push(details, "Trusted", Some(device.is_trusted().await?.to_string()));
    push(details, "Blocked", Some(device.is_blocked().await?.to_string()));
    push(details, "WakeAllowed", device.is_wake_allowed().await?.map(|value| value.to_string()));
    push(details, "LegacyPairing", Some(device.is_legacy_pairing().await?.to_string()));
    push(details, "TxPower", device.tx_power().await?.map(|value| value.to_string()));
    push(details, "ServicesResolved", Some(device.is_services_resolved().await?.to_string()));
    push(details, "Modalias", device.modalias().await?.map(|value| {
        format!("{}:v{:04X}p{:04X}d{:04X}", value.source, value.vendor, value.product, value.device)
    }));
    push(details, "AdvertisingFlags", device.advertising_flags().await?.map(|flags| BytesUtil::hex(&flags)));
    push(details, "ManufacturerData", device.manufacturer_data().await?.map(|entries| {
        let mut lines: Vec<String> = entries
            .iter()
            .map(|(company, payload)| format!("0x{company:04X} = {}", BytesUtil::hex(payload)))
            .collect();
        lines.sort();
        lines.join(ENTRY_SEPARATOR)
    }));
    push(details, "ServiceData", device.service_data().await?.map(|entries| {
        let mut lines: Vec<String> = entries
            .iter()
            .map(|(service, payload)| format!("{service} = {}", BytesUtil::hex(payload)))
            .collect();
        lines.sort();
        lines.join(ENTRY_SEPARATOR)
    }));
    Ok(())
}

async fn read_gatt(device: &Device, read_values: bool) -> CoreResult<Vec<GattService>> {
    let mut services = Vec::new();
    for service in device.services().await? {
        services.push(read_service(&service, read_values).await?);
    }
    Ok(services)
}

async fn read_service(service: &Service, read_values: bool) -> CoreResult<GattService> {
    let mut characteristics = Vec::new();
    for characteristic in service.characteristics().await? {
        let flags = characteristic.flags().await?;
        let value = if read_values && flags.read {
            characteristic.read().await.ok()
        } else {
            None
        };
        characteristics.push(GattCharacteristic {
            uuid: characteristic.uuid().await?,
            properties: properties(&flags),
            value,
        });
    }
    Ok(GattService {
        uuid: service.uuid().await?,
        characteristics,
    })
}

fn properties(flags: &CharacteristicFlags) -> Vec<CharacteristicProperty> {
    [
        (flags.broadcast, CharacteristicProperty::Broadcast),
        (flags.read, CharacteristicProperty::Read),
        (flags.write_without_response, CharacteristicProperty::WriteWithoutResponse),
        (flags.write, CharacteristicProperty::Write),
        (flags.notify, CharacteristicProperty::Notify),
        (flags.indicate, CharacteristicProperty::Indicate),
        (flags.authenticated_signed_writes, CharacteristicProperty::AuthenticatedSignedWrites),
        (flags.extended_properties, CharacteristicProperty::ExtendedProperties),
        (flags.reliable_write, CharacteristicProperty::ReliableWrite),
        (flags.writable_auxiliaries, CharacteristicProperty::WritableAuxiliaries),
    ]
    .into_iter()
    .filter_map(|(enabled, property)| enabled.then_some(property))
    .collect()
}
