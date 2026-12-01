use std::fmt::Display;

use bluetooth_core::CoreError;
use serde::{Serialize, Serializer};

use crate::constants::UPDATE_FAILED;

#[derive(Debug)]
pub enum CommandError {
    Core(CoreError),
    Internal(&'static str),
    Update(String),
}

impl CommandError {
    pub fn update(error: impl Display) -> Self {
        Self::Update(format!("{UPDATE_FAILED} : {error}"))
    }
}

impl From<CoreError> for CommandError {
    fn from(error: CoreError) -> Self {
        Self::Core(error)
    }
}

impl Serialize for CommandError {
    fn serialize<S: Serializer>(&self, serializer: S) -> Result<S::Ok, S::Error> {
        match self {
            Self::Core(error) => serializer.serialize_str(&error.to_string()),
            Self::Internal(message) => serializer.serialize_str(message),
            Self::Update(message) => serializer.serialize_str(message),
        }
    }
}

pub type CommandResult<T> = Result<T, CommandError>;
