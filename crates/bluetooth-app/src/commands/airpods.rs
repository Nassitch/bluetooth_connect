use tauri::State;

use crate::dto::AppleProximityDto;
use crate::error::CommandResult;
use crate::state::AppState;

#[tauri::command]
pub fn airpods_status(state: State<'_, AppState>) -> CommandResult<Option<AppleProximityDto>> {
    Ok(state.airpods()?.as_ref().map(Into::into))
}
