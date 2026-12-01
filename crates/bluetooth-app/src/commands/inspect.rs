use bluetooth_core::model::BluetoothAddress;
use tauri::State;

use super::blocking::run_blocking;
use crate::dto::{DeviceDetailsDto, InspectRequest};
use crate::error::CommandResult;
use crate::state::AppState;

#[tauri::command]
pub async fn inspect_device(
    state: State<'_, AppState>,
    request: InspectRequest,
) -> CommandResult<DeviceDetailsDto> {
    let address: BluetoothAddress = request.address.parse()?;
    let options = state.database()?.inspect_options()?;
    let details = run_blocking(move || bluetooth_core::inspect(address, &options)).await?;
    let preference = state.database()?.preference(address)?;
    Ok(DeviceDetailsDto::new(&details, preference.as_ref()))
}
