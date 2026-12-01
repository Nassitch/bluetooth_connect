use std::fmt;

use uuid::Uuid;

use super::constants::{
    ATTRIBUTE_PROFILE_DESCRIPTORS, ATTRIBUTE_PROTOCOL_DESCRIPTORS, ATTRIBUTE_SERVICE_NAME,
    BLUETOOTH_BASE_UUID, PROFILE_VERSION_MINOR_MASK, RFCOMM_PROTOCOL, SDP_ALTERNATIVE, SDP_ALTERNATIVE_SEPARATOR,
    SDP_ATTRIBUTE_NAMES, SDP_BOOLEAN, SDP_FIXED_SIZES, SDP_LENGTH_PREFIXES, SDP_LIST_SEPARATOR,
    SDP_NIL, SDP_NIL_LABEL, SDP_SEQUENCE, SDP_SHORT_UUID_SIZES, SDP_SIGNED, SDP_SIZE_MASK,
    SDP_TEXT, SDP_TYPE_SHIFT, SDP_UNSIGNED, SDP_URL, SDP_UUID, SHORT_UUID_SHIFT, VERSION_MAJOR_SHIFT,
};
use super::services::{short_service_id, uuid_label};
use crate::model::SdpRecord;
use crate::util::bytes::BytesUtil;
use crate::util::lookup::lookup;

#[derive(Debug, Clone, PartialEq)]
pub enum SdpElement {
    Nil,
    Unsigned(u64),
    Signed(i64),
    Uuid(Uuid),
    Text(String),
    Boolean(bool),
    Sequence(Vec<SdpElement>),
    Alternative(Vec<SdpElement>),
    Url(String),
    Opaque(Vec<u8>),
}

impl SdpElement {
    pub fn parse(bytes: &[u8]) -> Option<Self> {
        let (element, rest) = Self::read(bytes)?;
        rest.is_empty().then_some(element)
    }

    fn read(bytes: &[u8]) -> Option<(Self, &[u8])> {
        let (&header, rest) = bytes.split_first()?;
        let kind = header >> SDP_TYPE_SHIFT;
        let (length, rest) = Self::length(kind, header & SDP_SIZE_MASK, rest)?;
        if rest.len() < length {
            return None;
        }
        let (data, rest) = rest.split_at(length);
        let element = match kind {
            SDP_NIL => Self::Nil,
            SDP_UNSIGNED => BytesUtil::big_endian(data).map_or_else(|| Self::Opaque(data.to_vec()), Self::Unsigned),
            SDP_SIGNED => Self::signed(data),
            SDP_UUID => Self::Uuid(Self::uuid(data)?),
            SDP_TEXT => Self::Text(BytesUtil::text(data)),
            SDP_BOOLEAN => Self::Boolean(data.iter().any(|byte| *byte != 0)),
            SDP_SEQUENCE => Self::Sequence(Self::list(data)?),
            SDP_ALTERNATIVE => Self::Alternative(Self::list(data)?),
            SDP_URL => Self::Url(BytesUtil::text(data)),
            _ => return None,
        };
        Some((element, rest))
    }

    fn length(kind: u8, size_index: u8, rest: &[u8]) -> Option<(usize, &[u8])> {
        if kind == SDP_NIL {
            return Some((0, rest));
        }
        if let Some(size) = SDP_FIXED_SIZES.get(usize::from(size_index)) {
            return Some((*size, rest));
        }
        let width = lookup_width(size_index)?;
        let prefix = rest.get(..width)?;
        let length = usize::try_from(BytesUtil::big_endian(prefix)?).ok()?;
        Some((length, &rest[width..]))
    }

    fn signed(data: &[u8]) -> Self {
        let Some(&first) = data.first() else {
            return Self::Opaque(Vec::new());
        };
        if data.len() > size_of::<i64>() {
            return Self::Opaque(data.to_vec());
        }
        let fill = if i8::from_be_bytes([first]).is_negative() { u8::MAX } else { 0 };
        let mut bytes = [fill; size_of::<i64>()];
        bytes[size_of::<i64>() - data.len()..].copy_from_slice(data);
        Self::Signed(i64::from_be_bytes(bytes))
    }

    fn uuid(data: &[u8]) -> Option<Uuid> {
        if SDP_SHORT_UUID_SIZES.contains(&data.len()) {
            let short = u128::from(BytesUtil::big_endian(data)?);
            return Some(Uuid::from_u128(BLUETOOTH_BASE_UUID | (short << SHORT_UUID_SHIFT)));
        }
        Uuid::from_slice(data).ok()
    }

    fn list(mut data: &[u8]) -> Option<Vec<Self>> {
        let mut elements = Vec::new();
        while !data.is_empty() {
            let (element, rest) = Self::read(data)?;
            elements.push(element);
            data = rest;
        }
        Some(elements)
    }
}

fn lookup_width(size_index: u8) -> Option<usize> {
    SDP_LENGTH_PREFIXES
        .iter()
        .find(|(index, _)| *index == size_index)
        .map(|(_, width)| *width)
}

fn write_list(formatter: &mut fmt::Formatter<'_>, items: &[SdpElement], separator: &str) -> fmt::Result {
    let parts: Vec<String> = items.iter().map(ToString::to_string).collect();
    formatter.write_str(&parts.join(separator))
}

impl fmt::Display for SdpElement {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::Nil => formatter.write_str(SDP_NIL_LABEL),
            Self::Unsigned(value) => write!(formatter, "0x{value:X}"),
            Self::Signed(value) => write!(formatter, "{value}"),
            Self::Uuid(uuid) => formatter.write_str(&uuid_label(uuid)),
            Self::Text(text) | Self::Url(text) => write!(formatter, "\"{text}\""),
            Self::Boolean(value) => write!(formatter, "{value}"),
            Self::Sequence(items) => {
                formatter.write_str("[")?;
                write_list(formatter, items, SDP_LIST_SEPARATOR)?;
                formatter.write_str("]")
            }
            Self::Alternative(items) => {
                formatter.write_str("<")?;
                write_list(formatter, items, SDP_ALTERNATIVE_SEPARATOR)?;
                formatter.write_str(">")
            }
            Self::Opaque(bytes) => formatter.write_str(&BytesUtil::hex(bytes)),
        }
    }
}

pub fn format_profile_version(version: u16) -> String {
    format!(
        "{}.{}",
        version >> VERSION_MAJOR_SHIFT,
        version & PROFILE_VERSION_MINOR_MASK
    )
}

pub fn attribute_name(id: u16) -> Option<&'static str> {
    lookup(SDP_ATTRIBUTE_NAMES, id)
}

impl SdpRecord {
    pub fn element(&self, id: u16) -> Option<SdpElement> {
        self.attributes
            .iter()
            .find(|attribute| attribute.id == id)
            .and_then(|attribute| SdpElement::parse(&attribute.raw))
    }

    pub fn service_name(&self) -> Option<String> {
        match self.element(ATTRIBUTE_SERVICE_NAME)? {
            SdpElement::Text(name) => Some(name),
            _ => None,
        }
    }

    pub fn rfcomm_channel(&self) -> Option<u8> {
        self.descriptor_pairs(ATTRIBUTE_PROTOCOL_DESCRIPTORS)
            .into_iter()
            .find(|(protocol, _)| short_service_id(protocol) == Some(RFCOMM_PROTOCOL))
            .and_then(|(_, channel)| u8::try_from(channel).ok())
    }

    pub fn profiles(&self) -> Vec<(Uuid, u16)> {
        self.descriptor_pairs(ATTRIBUTE_PROFILE_DESCRIPTORS)
            .into_iter()
            .filter_map(|(profile, version)| Some((profile, u16::try_from(version).ok()?)))
            .collect()
    }

    fn descriptor_pairs(&self, id: u16) -> Vec<(Uuid, u64)> {
        let Some(SdpElement::Sequence(descriptors)) = self.element(id) else {
            return Vec::new();
        };
        descriptors
            .iter()
            .filter_map(|descriptor| match descriptor {
                SdpElement::Sequence(items) => match items.as_slice() {
                    [SdpElement::Uuid(uuid), SdpElement::Unsigned(value), ..] => Some((*uuid, *value)),
                    _ => None,
                },
                _ => None,
            })
            .collect()
    }
}
