use uuid::Uuid;
use windows::core::GUID;

pub fn to_uuid(guid: GUID) -> Uuid {
    Uuid::from_u128(guid.to_u128())
}
