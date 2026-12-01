use super::constants::{BITS_PER_BYTE, HEX_BYTE_SEPARATOR, NUL_CHARACTER};

pub struct BytesUtil;

impl BytesUtil {
    pub fn hex(bytes: &[u8]) -> String {
        Self::hex_joined(bytes, HEX_BYTE_SEPARATOR)
    }

    pub fn hex_joined(bytes: &[u8], separator: &str) -> String {
        bytes
            .iter()
            .map(|byte| format!("{byte:02X}"))
            .collect::<Vec<String>>()
            .join(separator)
    }

    pub fn text(bytes: &[u8]) -> String {
        String::from_utf8_lossy(bytes)
            .trim_end_matches(NUL_CHARACTER)
            .to_owned()
    }

    pub fn printable_text(bytes: &[u8]) -> Option<String> {
        let text = Self::text(bytes);
        (!text.is_empty() && text.chars().all(|character| !character.is_control()))
            .then_some(text)
    }

    pub fn big_endian(bytes: &[u8]) -> Option<u64> {
        (bytes.len() <= size_of::<u64>()).then(|| {
            bytes
                .iter()
                .fold(0, |value, byte| (value << BITS_PER_BYTE) | u64::from(*byte))
        })
    }

    pub fn u16_le(bytes: &[u8], offset: usize) -> Option<u16> {
        let pair = bytes.get(offset..offset + size_of::<u16>())?;
        Some(u16::from_le_bytes([pair[0], pair[1]]))
    }
}
