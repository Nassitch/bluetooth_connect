use uuid::Uuid;

use super::constants::{
    APPEARANCE_CHARACTERISTIC, BATTERY_LEVEL_CHARACTERISTIC, DECIBEL_MILLIWATT_SUFFIX,
    KNOWN_CHARACTERISTICS, PERCENT_SUFFIX, PNP_ID_CHARACTERISTIC, PNP_PRODUCT_OFFSET,
    PNP_SOURCE_INDEX, PNP_VENDOR_OFFSET, PNP_VERSION_OFFSET, TEXT_CHARACTERISTICS,
    TX_POWER_CHARACTERISTIC,
};
use super::services::short_service_id;
use super::vendor::format_version;
use crate::util::bytes::BytesUtil;
use crate::util::lookup::lookup;

pub fn characteristic_name(uuid: &Uuid) -> Option<&'static str> {
    short_service_id(uuid).and_then(|short_id| lookup(KNOWN_CHARACTERISTICS, short_id))
}

pub fn decode_characteristic(uuid: &Uuid, value: &[u8]) -> Option<String> {
    match short_service_id(uuid) {
        Some(short_id) if TEXT_CHARACTERISTICS.contains(&short_id) => Some(BytesUtil::text(value)),
        Some(BATTERY_LEVEL_CHARACTERISTIC) => value.first().map(|level| format!("{level}{PERCENT_SUFFIX}")),
        Some(TX_POWER_CHARACTERISTIC) => value
            .first()
            .map(|power| format!("{}{DECIBEL_MILLIWATT_SUFFIX}", i8::from_le_bytes([*power]))),
        Some(APPEARANCE_CHARACTERISTIC) => BytesUtil::u16_le(value, 0).map(|appearance| format!("0x{appearance:04X}")),
        Some(PNP_ID_CHARACTERISTIC) => decode_pnp_id(value),
        _ => BytesUtil::printable_text(value),
    }
}

fn decode_pnp_id(value: &[u8]) -> Option<String> {
    let source = value.get(PNP_SOURCE_INDEX)?;
    let vendor = BytesUtil::u16_le(value, PNP_VENDOR_OFFSET)?;
    let product = BytesUtil::u16_le(value, PNP_PRODUCT_OFFSET)?;
    let version = BytesUtil::u16_le(value, PNP_VERSION_OFFSET)?;
    Some(format!(
        "source {source}, VID 0x{vendor:04X}, PID 0x{product:04X}, version {}",
        format_version(version)
    ))
}
