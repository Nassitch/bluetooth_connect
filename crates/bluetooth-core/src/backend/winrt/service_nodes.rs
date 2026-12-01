use uuid::Uuid;
use windows::Devices::Enumeration::{DeviceInformation, DeviceInformationKind};
use windows::core::HSTRING;

use super::constants::{
    BATTERY_PROPERTY, HEX_RADIX, INSTANCE_FIELD_SEPARATOR, INSTANCE_ID_PROPERTY,
    INSTANCE_SEGMENT_SEPARATOR, INSTANCE_SUFFIX_SEPARATOR, PRESENT_PROPERTY, PRODUCT_FIELD_LENGTH,
    PRODUCT_MARKER, SERVICE_NODE_FILTER, SERVICE_UUID_END, SERVICE_UUID_START, VENDOR_FIELD_LENGTH,
    VENDOR_ID_MASK, VENDOR_MARKER, VENDOR_SOURCE_SHIFT,
};
use super::properties::{bool_property, property_keys, string_property, u8_property};
use super::types::ServiceNode;
use crate::CoreResult;
use crate::bluetooth::{DeviceIdentity, VendorIdSource};

pub fn present_service_nodes() -> CoreResult<Vec<ServiceNode>> {
    let nodes = DeviceInformation::FindAllAsyncWithKindAqsFilterAndAdditionalProperties(
        &HSTRING::from(SERVICE_NODE_FILTER),
        &property_keys(&[INSTANCE_ID_PROPERTY, PRESENT_PROPERTY, BATTERY_PROPERTY]),
        DeviceInformationKind::Device,
    )?
    .join()?;
    Ok(nodes
        .into_iter()
        .filter(|info| bool_property(info, PRESENT_PROPERTY).unwrap_or(false))
        .filter_map(|info| {
            let instance_id = string_property(&info, INSTANCE_ID_PROPERTY)?;
            let mut node = parse_instance_id(&instance_id)?;
            node.battery_percent = u8_property(&info, BATTERY_PROPERTY);
            Some(node)
        })
        .collect())
}

fn parse_instance_id(instance_id: &str) -> Option<ServiceNode> {
    let normalized = instance_id.to_ascii_uppercase();
    let uuid_start = normalized.find(SERVICE_UUID_START)? + 1;
    let uuid_end = normalized.find(SERVICE_UUID_END)?;
    let service = Uuid::parse_str(normalized.get(uuid_start..uuid_end)?).ok()?;
    let address = normalized
        .rsplit(INSTANCE_SEGMENT_SEPARATOR)
        .next()?
        .rsplit(INSTANCE_FIELD_SEPARATOR)
        .next()?
        .split(INSTANCE_SUFFIX_SEPARATOR)
        .next()?
        .parse()
        .ok()?;
    Some(ServiceNode {
        address,
        service,
        identity: parse_identity(&normalized),
        battery_percent: None,
    })
}

pub fn parse_identity(instance_id: &str) -> Option<DeviceIdentity> {
    let vendor = hex_field(instance_id, VENDOR_MARKER, VENDOR_FIELD_LENGTH)?;
    let product = hex_field(instance_id, PRODUCT_MARKER, PRODUCT_FIELD_LENGTH)?;
    Some(DeviceIdentity {
        source: VendorIdSource::from_code((vendor >> VENDOR_SOURCE_SHIFT) as u16),
        vendor_id: (vendor & VENDOR_ID_MASK) as u16,
        product_id: product as u16,
    })
}

fn hex_field(source: &str, marker: &str, length: usize) -> Option<u32> {
    let start = source.find(marker)? + marker.len();
    u32::from_str_radix(source.get(start..start + length)?, HEX_RADIX).ok()
}
