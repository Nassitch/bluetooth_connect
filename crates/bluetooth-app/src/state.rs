use std::sync::{Mutex, MutexGuard};

use bluetooth_core::apple::AppleProximity;
use bluetooth_core::storage::Database;

use crate::constants::STATE_LOCK_POISONED;
use crate::error::CommandError;

pub struct AppState {
    database: Mutex<Database>,
    airpods: Mutex<Option<AppleProximity>>,
}

impl AppState {
    pub fn new(database: Database) -> Self {
        Self {
            database: Mutex::new(database),
            airpods: Mutex::new(None),
        }
    }

    pub fn database(&self) -> Result<MutexGuard<'_, Database>, CommandError> {
        lock(&self.database)
    }

    pub fn airpods(&self) -> Result<Option<AppleProximity>, CommandError> {
        Ok(lock(&self.airpods)?.clone())
    }

    pub fn set_airpods(&self, proximity: Option<AppleProximity>) -> Result<(), CommandError> {
        *lock(&self.airpods)? = proximity;
        Ok(())
    }
}

fn lock<T>(mutex: &Mutex<T>) -> Result<MutexGuard<'_, T>, CommandError> {
    mutex
        .lock()
        .map_err(|_| CommandError::Internal(STATE_LOCK_POISONED))
}
