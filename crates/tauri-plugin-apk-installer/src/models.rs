use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize)]
pub struct InstallRequest {
    pub path: String,
}

#[derive(Debug, Deserialize)]
pub struct InstallResponse {}
