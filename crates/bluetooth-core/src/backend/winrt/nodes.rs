use windows::Devices::Enumeration::{DeviceInformation, DeviceInformationKind};
use windows::core::HSTRING;

use super::constants::{
    INSTANCE_ID_CONTAINS_FILTER, INSTANCE_ID_PROPERTY, NODE_PROPERTIES, PRODUCT_VERSION_PROPERTY,
};
use super::properties::{describe_all, property_keys, string_property, u16_property};
use super::service_nodes::parse_identity;
use crate::CoreResult;
use crate::model::{BluetoothAddress, DeviceDetails};

pub fn read_device_nodes(address: BluetoothAddress, details: &mut DeviceDetails) -> CoreResult<()> {
    let mut keys = vec![INSTANCE_ID_PROPERTY];
    keys.extend_from_slice(NODE_PROPERTIES);
    let filter = HSTRING::from(format!("{INSTANCE_ID_CONTAINS_FILTER}\"{}\"", address.compact()));
    let nodes = DeviceInformation::FindAllAsyncWithKindAqsFilterAndAdditionalProperties(
        &filter,
        &property_keys(&keys),
        DeviceInformationKind::Device,
    )?
    .join()?;
    for info in nodes {
        let instance_id = string_property(&info, INSTANCE_ID_PROPERTY).unwrap_or_default();
        let source = info
            .Name()
            .ok()
            .filter(|name| !name.is_empty())
            .map_or_else(|| instance_id.clone(), |name| name.to_string_lossy());
        if details.identity.is_none() {
            details.identity = parse_identity(&instance_id.to_ascii_uppercase());
        }
        if details.product_version.is_none() {
            details.product_version = u16_property(&info, PRODUCT_VERSION_PROPERTY);
        }
        describe_all(details, &source, &info);
    }
    Ok(())
}
