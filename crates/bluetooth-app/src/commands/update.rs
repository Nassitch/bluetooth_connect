use tauri::AppHandle;
use tauri::ipc::Channel;

use crate::dto::{UpdateProgressDto, UpdateStatusDto};
use crate::error::CommandResult;
use crate::update;

#[tauri::command]
pub async fn check_update(app: AppHandle) -> CommandResult<UpdateStatusDto> {
    Ok(UpdateStatusDto::new(update::check(&app).await?))
}

#[tauri::command]
pub async fn install_update(
    app: AppHandle,
    on_progress: Channel<UpdateProgressDto>,
) -> CommandResult<()> {
    update::install(&app, &on_progress).await
}
