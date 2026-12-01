mod class_of_device;
mod constants;
mod gatt;
mod sdp;
mod services;
mod vendor;

pub use class_of_device::ClassOfDevice;
pub use gatt::{characteristic_name, decode_characteristic};
pub use sdp::{SdpElement, attribute_name, format_profile_version};
pub use services::{service_name, short_service_id, uuid_label, uuid_name};
pub use vendor::{DeviceIdentity, VendorIdSource, format_version};
