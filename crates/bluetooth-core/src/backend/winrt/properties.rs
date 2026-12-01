use uuid::Uuid;
use windows::Devices::Enumeration::DeviceInformation;
use windows::Foundation::Collections::IIterable;
use windows::Foundation::{DateTime, IPropertyValue, PropertyType};
use windows::core::{Array, HSTRING, IInspectable, Interface};

use super::constants::{
    PROPERTY_LABELS, PROPERTY_LIST_SEPARATOR, WINDOWS_EPOCH_OFFSET_SECONDS,
    WINDOWS_TICKS_PER_SECOND,
};
use crate::model::DeviceDetails;
use crate::util::bytes::BytesUtil;
use crate::util::date::DateUtil;

fn property(info: &DeviceInformation, key: &str) -> Option<IPropertyValue> {
    info.Properties()
        .ok()?
        .Lookup(&HSTRING::from(key))
        .ok()?
        .cast::<IPropertyValue>()
        .ok()
}

pub fn string_property(info: &DeviceInformation, key: &str) -> Option<String> {
    property(info, key)?.GetString().ok().map(|value| value.to_string_lossy())
}

pub fn bool_property(info: &DeviceInformation, key: &str) -> Option<bool> {
    property(info, key)?.GetBoolean().ok()
}

pub fn u8_property(info: &DeviceInformation, key: &str) -> Option<u8> {
    property(info, key)?.GetUInt8().ok()
}

pub fn u16_property(info: &DeviceInformation, key: &str) -> Option<u16> {
    let value = property(info, key)?;
    (value.Type().ok()? == PropertyType::UInt16)
        .then(|| value.GetUInt16().ok())
        .flatten()
}

pub fn property_keys(keys: &[&str]) -> IIterable<HSTRING> {
    keys.iter()
        .map(|key| HSTRING::from(*key))
        .collect::<Vec<HSTRING>>()
        .into()
}

pub fn property_label(key: &str) -> Option<&'static str> {
    PROPERTY_LABELS
        .iter()
        .find(|(candidate, _)| candidate.eq_ignore_ascii_case(key))
        .map(|(_, label)| *label)
}

pub fn describe_all(details: &mut DeviceDetails, source: &str, info: &DeviceInformation) {
    let Ok(properties) = info.Properties() else {
        return;
    };
    let mut entries: Vec<(String, String)> = properties
        .into_iter()
        .filter_map(|pair| {
            let key = pair.Key().ok()?.to_string_lossy();
            let value = format_value(&pair.Value().ok()?)?;
            Some((key, value))
        })
        .collect();
    entries.sort();
    for (key, value) in entries {
        details.add_property(source, &key, property_label(&key), Some(value));
    }
}

fn format_value(value: &IInspectable) -> Option<String> {
    let value = value.cast::<IPropertyValue>().ok()?;
    match value.Type().ok()? {
        PropertyType::String => value.GetString().ok().map(|text| text.to_string_lossy()),
        PropertyType::Boolean => value.GetBoolean().ok().map(|flag| flag.to_string()),
        PropertyType::UInt8 => value.GetUInt8().ok().map(|number| unsigned(number.into())),
        PropertyType::UInt16 => value.GetUInt16().ok().map(|number| unsigned(number.into())),
        PropertyType::UInt32 => value.GetUInt32().ok().map(|number| unsigned(number.into())),
        PropertyType::UInt64 => value.GetUInt64().ok().map(unsigned),
        PropertyType::Int16 => value.GetInt16().ok().map(|number| number.to_string()),
        PropertyType::Int32 => value.GetInt32().ok().map(|number| number.to_string()),
        PropertyType::Int64 => value.GetInt64().ok().map(|number| number.to_string()),
        PropertyType::Single => value.GetSingle().ok().map(|number| number.to_string()),
        PropertyType::Double => value.GetDouble().ok().map(|number| number.to_string()),
        PropertyType::Guid => value
            .GetGuid()
            .ok()
            .map(|guid| Uuid::from_u128(guid.to_u128()).to_string()),
        PropertyType::DateTime => value.GetDateTime().ok().and_then(format_date),
        PropertyType::UInt8Array => {
            let mut bytes = Array::<u8>::new();
            value.GetUInt8Array(&mut bytes).ok()?;
            Some(BytesUtil::hex(&bytes))
        }
        PropertyType::StringArray => {
            let mut texts = Array::<HSTRING>::new();
            value.GetStringArray(&mut texts).ok()?;
            Some(
                texts
                    .iter()
                    .map(HSTRING::to_string_lossy)
                    .collect::<Vec<String>>()
                    .join(PROPERTY_LIST_SEPARATOR),
            )
        }
        _ => None,
    }
}

fn unsigned(number: u64) -> String {
    format!("{number} (0x{number:X})")
}

fn format_date(date: DateTime) -> Option<String> {
    let seconds = date.universal_time / WINDOWS_TICKS_PER_SECOND - WINDOWS_EPOCH_OFFSET_SECONDS;
    DateUtil::from_unix_seconds(seconds)
        .ok()
        .map(|timestamp| DateUtil::format_local(&timestamp))
}
