use std::fmt;
use std::str::FromStr;

use super::constants::{
    ADDRESS_COMPACT_SEPARATOR, ADDRESS_DISPLAY_SEPARATOR, ADDRESS_HEX_LENGTH, ADDRESS_LENGTH,
    ADDRESS_SEPARATORS, HEX_RADIX, U64_LENGTH,
};
use crate::CoreError;
use crate::util::bytes::BytesUtil;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, PartialOrd, Ord)]
pub struct BluetoothAddress([u8; ADDRESS_LENGTH]);

impl BluetoothAddress {
    pub const fn from_bytes(bytes: [u8; ADDRESS_LENGTH]) -> Self {
        Self(bytes)
    }

    pub fn from_u64(value: u64) -> Self {
        let bytes = value.to_be_bytes();
        let mut address = [0; ADDRESS_LENGTH];
        address.copy_from_slice(&bytes[bytes.len() - ADDRESS_LENGTH..]);
        Self(address)
    }

    pub const fn bytes(&self) -> [u8; ADDRESS_LENGTH] {
        self.0
    }

    pub fn to_u64(&self) -> u64 {
        let mut bytes = [0; U64_LENGTH];
        bytes[U64_LENGTH - ADDRESS_LENGTH..].copy_from_slice(&self.0);
        u64::from_be_bytes(bytes)
    }

    pub fn compact(&self) -> String {
        self.joined(ADDRESS_COMPACT_SEPARATOR)
    }

    fn joined(&self, separator: &str) -> String {
        BytesUtil::hex_joined(&self.0, separator)
    }
}

impl FromStr for BluetoothAddress {
    type Err = CoreError;

    fn from_str(value: &str) -> Result<Self, Self::Err> {
        let digits: String = value
            .chars()
            .filter(|character| !ADDRESS_SEPARATORS.contains(character))
            .collect();
        if digits.len() != ADDRESS_HEX_LENGTH {
            return Err(CoreError::InvalidAddress(value.to_owned()));
        }
        u64::from_str_radix(&digits, HEX_RADIX)
            .map(Self::from_u64)
            .map_err(|_| CoreError::InvalidAddress(value.to_owned()))
    }
}

impl fmt::Display for BluetoothAddress {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        formatter.write_str(&self.joined(ADDRESS_DISPLAY_SEPARATOR))
    }
}
