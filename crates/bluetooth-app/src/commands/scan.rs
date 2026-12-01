use tauri::State;

use super::blocking::run_blocking;
use crate::dto::{DeviceDto, ScanRequest};
use crate::error::CommandResult;
use crate::state::AppState;

#[tauri::command]
pub async fn scan_devices(
    state: State<'_, AppState>,
    request: ScanRequest,
) -> CommandResult<Vec<DeviceDto>> {
    let options = state
        .database()?
        .scan_options(request.duration_seconds, request.include_nearby)?;
    let devices = run_blocking(move || bluetooth_core::scan(&options)).await?;
    let mut database = state.database()?;
    database.record_scan(&devices)?;
    let preferences = database.preferences()?;
    let mut dtos: Vec<DeviceDto> = devices
        .iter()
        .map(|device| {
            let preference = preferences
                .iter()
                .find(|preference| preference.address == device.address);
            DeviceDto::new(device, preference)
        })
        .collect();
    dtos.sort_by_key(|dto| !dto.is_favorite());
    Ok(dtos)
}
