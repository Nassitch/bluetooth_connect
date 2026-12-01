use bluetooth_core::storage::{Database, Setting};
use tauri::State;

use crate::dto::{SettingDto, SettingUpdate};
use crate::error::CommandResult;
use crate::state::AppState;

#[tauri::command]
pub fn list_settings(state: State<'_, AppState>) -> CommandResult<Vec<SettingDto>> {
    let database = state.database()?;
    collect_settings(&database)
}

#[tauri::command]
pub fn update_setting(
    state: State<'_, AppState>,
    update: SettingUpdate,
) -> CommandResult<Vec<SettingDto>> {
    let database = state.database()?;
    database.set_setting(update.key.parse()?, &update.value)?;
    collect_settings(&database)
}

fn collect_settings(database: &Database) -> CommandResult<Vec<SettingDto>> {
    Setting::ALL
        .into_iter()
        .map(|setting| Ok(SettingDto::new(setting, database.setting(setting)?)))
        .collect()
}
