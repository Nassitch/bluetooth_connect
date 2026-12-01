use bluetooth_core::bluetooth::{
    SdpElement, attribute_name, decode_characteristic, format_profile_version, format_version,
    uuid_name,
};
use bluetooth_core::model::{
    DeviceDetails, DeviceProperty, GattCharacteristic, GattService, SdpAttribute, SdpRecord,
};
use bluetooth_core::storage::DevicePreference;
use bluetooth_core::util::bytes::BytesUtil;
use serde::{Deserialize, Serialize};
use uuid::Uuid;

use super::device::DeviceIdentityDto;

#[derive(Debug, Deserialize)]
pub struct InspectRequest {
    pub address: String,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DevicePropertyDto {
    source: String,
    key: String,
    label: Option<&'static str>,
    value: String,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SdpAttributeDto {
    id: u16,
    name: Option<&'static str>,
    raw: String,
    decoded: Option<String>,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SdpProfileDto {
    uuid: String,
    name: Option<&'static str>,
    version: String,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SdpRecordDto {
    uuid: String,
    name: Option<&'static str>,
    service_name: Option<String>,
    rfcomm_channel: Option<u8>,
    profiles: Vec<SdpProfileDto>,
    attributes: Vec<SdpAttributeDto>,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct GattCharacteristicDto {
    uuid: String,
    name: Option<&'static str>,
    properties: Vec<&'static str>,
    raw: Option<String>,
    decoded: Option<String>,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct GattServiceDto {
    uuid: String,
    name: Option<&'static str>,
    characteristics: Vec<GattCharacteristicDto>,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DeviceDetailsDto {
    address: String,
    name: Option<String>,
    identity: Option<DeviceIdentityDto>,
    product_version: Option<String>,
    properties: Vec<DevicePropertyDto>,
    sdp_records: Vec<SdpRecordDto>,
    gatt_services: Vec<GattServiceDto>,
    warnings: Vec<String>,
    alias: Option<String>,
    favorite: bool,
}

fn named(uuid: &Uuid) -> (String, Option<&'static str>) {
    (uuid.to_string(), uuid_name(uuid))
}

impl From<&DeviceProperty> for DevicePropertyDto {
    fn from(property: &DeviceProperty) -> Self {
        Self {
            source: property.source.clone(),
            key: property.key.clone(),
            label: property.label,
            value: property.value.clone(),
        }
    }
}

impl From<&SdpAttribute> for SdpAttributeDto {
    fn from(attribute: &SdpAttribute) -> Self {
        Self {
            id: attribute.id,
            name: attribute_name(attribute.id),
            raw: BytesUtil::hex(&attribute.raw),
            decoded: SdpElement::parse(&attribute.raw).map(|element| element.to_string()),
        }
    }
}

impl From<&SdpRecord> for SdpRecordDto {
    fn from(record: &SdpRecord) -> Self {
        let (uuid, name) = named(&record.service);
        Self {
            uuid,
            name,
            service_name: record.service_name(),
            rfcomm_channel: record.rfcomm_channel(),
            profiles: record
                .profiles()
                .into_iter()
                .map(|(profile, version)| {
                    let (uuid, name) = named(&profile);
                    SdpProfileDto {
                        uuid,
                        name,
                        version: format_profile_version(version),
                    }
                })
                .collect(),
            attributes: record.attributes.iter().map(Into::into).collect(),
        }
    }
}

impl From<&GattCharacteristic> for GattCharacteristicDto {
    fn from(characteristic: &GattCharacteristic) -> Self {
        let (uuid, name) = named(&characteristic.uuid);
        let value = characteristic.value.as_deref();
        Self {
            uuid,
            name,
            properties: characteristic
                .properties
                .iter()
                .map(|property| property.code())
                .collect(),
            raw: value.map(BytesUtil::hex),
            decoded: value.and_then(|bytes| decode_characteristic(&characteristic.uuid, bytes)),
        }
    }
}

impl From<&GattService> for GattServiceDto {
    fn from(service: &GattService) -> Self {
        let (uuid, name) = named(&service.uuid);
        Self {
            uuid,
            name,
            characteristics: service.characteristics.iter().map(Into::into).collect(),
        }
    }
}

impl DeviceDetailsDto {
    pub fn new(details: &DeviceDetails, preference: Option<&DevicePreference>) -> Self {
        Self {
            address: details.address.to_string(),
            name: details.name.clone(),
            identity: details.identity.map(Into::into),
            product_version: details.product_version.map(format_version),
            properties: details.properties.iter().map(Into::into).collect(),
            sdp_records: details.sdp_records.iter().map(Into::into).collect(),
            gatt_services: details.gatt_services.iter().map(Into::into).collect(),
            warnings: details.warnings.clone(),
            alias: preference.and_then(|preference| preference.alias.clone()),
            favorite: preference.is_some_and(|preference| preference.favorite),
        }
    }
}
