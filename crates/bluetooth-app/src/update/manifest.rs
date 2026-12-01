use std::collections::HashMap;

use serde::Deserialize;

#[derive(Debug, Deserialize)]
pub struct UpdaterConfig {
    pub pubkey: String,
    pub endpoints: Vec<String>,
}

#[derive(Debug, Deserialize)]
pub struct ReleaseManifest {
    pub version: String,
    pub platforms: HashMap<String, ReleaseAsset>,
}

#[derive(Debug, Deserialize)]
pub struct ReleaseAsset {
    pub url: String,
    pub signature: String,
}

pub struct AvailableUpdate {
    pub version: String,
    pub asset: ReleaseAsset,
    pub pubkey: String,
}
