use uuid::Uuid;

use super::constants::{
    BLUETOOTH_BASE_UUID, BLUETOOTH_BASE_UUID_MASK, KNOWN_CUSTOM_SERVICES, KNOWN_PROTOCOLS,
    KNOWN_SERVICES, SHORT_UUID_SHIFT,
};
use super::gatt::characteristic_name;
use crate::util::lookup::lookup;

pub fn short_service_id(service: &Uuid) -> Option<u16> {
    let value = service.as_u128();
    (value & BLUETOOTH_BASE_UUID_MASK == BLUETOOTH_BASE_UUID)
        .then(|| u16::try_from(value >> SHORT_UUID_SHIFT).ok())
        .flatten()
}

pub fn service_name(service: &Uuid) -> Option<&'static str> {
    short_service_id(service)
        .and_then(|short_id| lookup(KNOWN_SERVICES, short_id))
        .or_else(|| lookup(KNOWN_CUSTOM_SERVICES, service.as_u128()))
}

pub fn uuid_name(uuid: &Uuid) -> Option<&'static str> {
    service_name(uuid)
        .or_else(|| short_service_id(uuid).and_then(|short_id| lookup(KNOWN_PROTOCOLS, short_id)))
        .or_else(|| characteristic_name(uuid))
}

pub fn uuid_label(uuid: &Uuid) -> String {
    let identifier = short_service_id(uuid).map_or_else(|| uuid.to_string(), |short_id| format!("0x{short_id:04X}"));
    match uuid_name(uuid) {
        Some(name) => format!("{identifier} ({name})"),
        None => identifier,
    }
}
