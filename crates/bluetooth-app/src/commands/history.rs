use tauri::State;

use crate::dto::{HistoryRequest, KnownDeviceDto, ObservationDto};
use crate::error::CommandResult;
use crate::state::AppState;

#[tauri::command]
pub fn known_devices(state: State<'_, AppState>) -> CommandResult<Vec<KnownDeviceDto>> {
    Ok(state
        .database()?
        .known_devices()?
        .into_iter()
        .map(Into::into)
        .collect())
}

#[tauri::command]
pub fn device_history(
    state: State<'_, AppState>,
    request: HistoryRequest,
) -> CommandResult<Vec<ObservationDto>> {
    Ok(state
        .database()?
        .observations(&request.address, request.limit)?
        .into_iter()
        .map(Into::into)
        .collect())
}
