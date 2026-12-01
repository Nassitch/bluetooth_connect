mod commands;
mod constants;
mod dto;
mod error;
mod state;

use bluetooth_core::storage::{DATABASE_FILE_NAME, Database};
use tauri::Manager;

use crate::constants::STARTUP_FAILED;
use crate::state::AppState;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            let database_path = app.path().app_data_dir()?.join(DATABASE_FILE_NAME);
            let database = Database::open(&database_path)?;
            app.manage(AppState::new(database));
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::scan::scan_devices,
            commands::inspect::inspect_device,
            commands::preferences::update_device_preference,
            commands::history::known_devices,
            commands::history::device_history,
            commands::settings::list_settings,
            commands::settings::update_setting,
        ])
        .run(tauri::generate_context!())
        .expect(STARTUP_FAILED);
}
