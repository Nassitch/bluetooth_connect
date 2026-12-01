use bluetooth_core::storage::DevicePreference;
use serde::{Deserialize, Serialize};

#[derive(Debug, Deserialize)]
pub struct PreferenceUpdate {
    pub address: String,
    pub alias: Option<String>,
    pub favorite: bool,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DevicePreferenceDto {
    address: String,
    alias: Option<String>,
    favorite: bool,
}

impl From<DevicePreference> for DevicePreferenceDto {
    fn from(preference: DevicePreference) -> Self {
        Self {
            address: preference.address.to_string(),
            alias: preference.alias,
            favorite: preference.favorite,
        }
    }
}
