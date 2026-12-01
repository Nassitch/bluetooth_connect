use std::sync::{Mutex, MutexGuard};

use bluetooth_core::storage::Database;

use crate::constants::STATE_LOCK_POISONED;
use crate::error::CommandError;

pub struct AppState {
    database: Mutex<Database>,
}

impl AppState {
    pub fn new(database: Database) -> Self {
        Self {
            database: Mutex::new(database),
        }
    }

    pub fn database(&self) -> Result<MutexGuard<'_, Database>, CommandError> {
        self.database
            .lock()
            .map_err(|_| CommandError::Internal(STATE_LOCK_POISONED))
    }
}
