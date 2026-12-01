use super::constants::{
    APPLE_BLUETOOTH_VENDOR_ID, APPLE_USB_VENDOR_ID, APPLE_VENDOR_NAME, VENDOR_SOURCE_BLUETOOTH_SIG,
    VENDOR_SOURCE_USB, VERSION_MAJOR_SHIFT, VERSION_MINOR_SHIFT, VERSION_NIBBLE_MASK,
};
use crate::apple;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum VendorIdSource {
    BluetoothSig,
    Usb,
    Unknown(u16),
}

impl VendorIdSource {
    pub const fn from_code(code: u16) -> Self {
        match code {
            VENDOR_SOURCE_BLUETOOTH_SIG => Self::BluetoothSig,
            VENDOR_SOURCE_USB => Self::Usb,
            other => Self::Unknown(other),
        }
    }

    pub const fn code(self) -> u16 {
        match self {
            Self::BluetoothSig => VENDOR_SOURCE_BLUETOOTH_SIG,
            Self::Usb => VENDOR_SOURCE_USB,
            Self::Unknown(other) => other,
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct DeviceIdentity {
    pub source: VendorIdSource,
    pub vendor_id: u16,
    pub product_id: u16,
}

impl DeviceIdentity {
    pub const fn is_apple(&self) -> bool {
        matches!(
            (self.source, self.vendor_id),
            (VendorIdSource::BluetoothSig, APPLE_BLUETOOTH_VENDOR_ID)
                | (VendorIdSource::Usb, APPLE_USB_VENDOR_ID)
        )
    }

    pub const fn vendor_name(&self) -> Option<&'static str> {
        if self.is_apple() {
            Some(APPLE_VENDOR_NAME)
        } else {
            None
        }
    }

    pub fn product_name(&self) -> Option<&'static str> {
        self.is_apple()
            .then(|| apple::model_name(self.product_id))
            .flatten()
    }
}

pub fn format_version(version: u16) -> String {
    format!(
        "{}.{}.{}",
        version >> VERSION_MAJOR_SHIFT,
        (version >> VERSION_MINOR_SHIFT) & VERSION_NIBBLE_MASK,
        version & VERSION_NIBBLE_MASK
    )
}
