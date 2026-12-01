use tauri::AppHandle;
use tauri::ipc::Channel;
use tauri_plugin_updater::{Update, UpdaterExt};

use crate::dto::UpdateProgressDto;
use crate::error::{CommandError, CommandResult};
use crate::update::constants::CHECK_TIMEOUT;

pub async fn check(app: &AppHandle) -> CommandResult<Option<String>> {
    Ok(find_update(app).await?.map(|update| update.version))
}

pub async fn install(app: &AppHandle, progress: &Channel<UpdateProgressDto>) -> CommandResult<()> {
    let Some(mut update) = find_update(app).await? else {
        return Ok(());
    };
    update.timeout = None;
    let mut downloaded: u64 = 0;
    update
        .download_and_install(
            |chunk, total| {
                downloaded += chunk as u64;
                let _ = progress.send(UpdateProgressDto::Downloading { downloaded, total });
            },
            || {
                let _ = progress.send(UpdateProgressDto::Installing);
            },
        )
        .await
        .map_err(CommandError::update)?;
    app.restart()
}

async fn find_update(app: &AppHandle) -> CommandResult<Option<Update>> {
    app.updater_builder()
        .timeout(CHECK_TIMEOUT)
        .build()
        .map_err(CommandError::update)?
        .check()
        .await
        .map_err(CommandError::update)
}
