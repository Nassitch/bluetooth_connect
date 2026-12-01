use serde::Serialize;

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdateStatusDto {
    available_version: Option<String>,
}

impl UpdateStatusDto {
    pub fn new(available_version: Option<String>) -> Self {
        Self { available_version }
    }
}

#[derive(Debug, Clone, Serialize)]
#[serde(tag = "stage", rename_all = "camelCase")]
pub enum UpdateProgressDto {
    Downloading { downloaded: u64, total: Option<u64> },
    Installing,
}
