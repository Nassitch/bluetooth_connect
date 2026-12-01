use bluetooth_core::storage::Setting;
use serde::{Deserialize, Serialize};

#[derive(Debug, Deserialize)]
pub struct SettingUpdate {
    pub key: String,
    pub value: String,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SettingDto {
    key: &'static str,
    value: String,
    default_value: &'static str,
}

impl SettingDto {
    pub fn new(setting: Setting, value: String) -> Self {
        Self {
            key: setting.key(),
            value,
            default_value: setting.default_value(),
        }
    }
}
