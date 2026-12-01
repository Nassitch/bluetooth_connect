use bluetooth_core::storage::DevicePreference;
use tauri::State;

use crate::dto::{DevicePreferenceDto, PreferenceUpdate};
use crate::error::CommandResult;
use crate::state::AppState;

#[tauri::command]
pub fn update_device_preference(
    state: State<'_, AppState>,
    update: PreferenceUpdate,
) -> CommandResult<DevicePreferenceDto> {
    let preference = DevicePreference {
        address: update.address.parse()?,
        alias: update.alias,
        favorite: update.favorite,
    };
    Ok(state.database()?.save_preference(&preference)?.into())
}
