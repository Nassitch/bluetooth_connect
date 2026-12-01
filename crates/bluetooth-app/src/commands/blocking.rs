use bluetooth_core::CoreResult;

use crate::constants::BACKGROUND_TASK_FAILED;
use crate::error::{CommandError, CommandResult};

pub async fn run_blocking<T: Send + 'static>(
    task: impl FnOnce() -> CoreResult<T> + Send + 'static,
) -> CommandResult<T> {
    Ok(tauri::async_runtime::spawn_blocking(task)
        .await
        .map_err(|_| CommandError::Internal(BACKGROUND_TASK_FAILED))??)
}
