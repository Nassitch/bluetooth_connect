use std::fs;

use base64::Engine;
use base64::engine::general_purpose::STANDARD;
use minisign_verify::{PublicKey, Signature};
use reqwest::Client;
use semver::Version;
use tauri::ipc::Channel;
use tauri::{AppHandle, Manager};
use tauri_plugin_apk_installer::ApkInstallerExt;

use crate::dto::UpdateProgressDto;
use crate::error::{CommandError, CommandResult};
use crate::update::constants::{
    ANDROID_PLATFORM, APK_FILE_NAME, CHECK_TIMEOUT, ENDPOINT_MISSING, SIGNED_VERSION_FIELD,
    SIGNED_VERSION_MISMATCH, TRUSTED_COMMENT_SEPARATOR, UPDATE_DIRECTORY, UPDATER_CONFIG_MISSING,
    UPDATER_PLUGIN, VERSION_PREFIX,
};
use crate::update::manifest::{AvailableUpdate, ReleaseManifest, UpdaterConfig};

pub async fn check(app: &AppHandle) -> CommandResult<Option<String>> {
    Ok(find_update(app, &client()?)
        .await?
        .map(|update| update.version))
}

pub async fn install(app: &AppHandle, progress: &Channel<UpdateProgressDto>) -> CommandResult<()> {
    let client = client()?;
    let Some(update) = find_update(app, &client).await? else {
        return Ok(());
    };
    let package = download(&client, &update.asset.url, progress).await?;
    verify(&package, &update)?;
    let _ = progress.send(UpdateProgressDto::Installing);
    let directory = app
        .path()
        .app_cache_dir()
        .map_err(CommandError::update)?
        .join(UPDATE_DIRECTORY);
    fs::create_dir_all(&directory).map_err(CommandError::update)?;
    let path = directory.join(APK_FILE_NAME);
    fs::write(&path, &package).map_err(CommandError::update)?;
    app.apk_installer()
        .install(&path)
        .map_err(CommandError::update)
}

fn client() -> CommandResult<Client> {
    Client::builder()
        .connect_timeout(CHECK_TIMEOUT)
        .build()
        .map_err(CommandError::update)
}

async fn find_update(app: &AppHandle, client: &Client) -> CommandResult<Option<AvailableUpdate>> {
    let config = updater_config(app)?;
    let endpoint = config
        .endpoints
        .first()
        .ok_or(CommandError::update(ENDPOINT_MISSING))?;
    let mut manifest: ReleaseManifest = client
        .get(endpoint)
        .send()
        .await
        .and_then(|response| response.error_for_status())
        .map_err(CommandError::update)?
        .json()
        .await
        .map_err(CommandError::update)?;
    if parse_version(&manifest.version)? <= app.package_info().version {
        return Ok(None);
    }
    Ok(manifest
        .platforms
        .remove(ANDROID_PLATFORM)
        .map(|asset| AvailableUpdate {
            version: manifest.version,
            asset,
            pubkey: config.pubkey,
        }))
}

fn updater_config(app: &AppHandle) -> CommandResult<UpdaterConfig> {
    let value = app
        .config()
        .plugins
        .0
        .get(UPDATER_PLUGIN)
        .cloned()
        .ok_or(CommandError::update(UPDATER_CONFIG_MISSING))?;
    serde_json::from_value(value).map_err(CommandError::update)
}

async fn download(
    client: &Client,
    url: &str,
    progress: &Channel<UpdateProgressDto>,
) -> CommandResult<Vec<u8>> {
    let mut response = client
        .get(url)
        .send()
        .await
        .and_then(|response| response.error_for_status())
        .map_err(CommandError::update)?;
    let total = response.content_length();
    let mut package = Vec::new();
    while let Some(chunk) = response.chunk().await.map_err(CommandError::update)? {
        package.extend_from_slice(&chunk);
        let _ = progress.send(UpdateProgressDto::Downloading {
            downloaded: package.len() as u64,
            total,
        });
    }
    Ok(package)
}

fn verify(package: &[u8], update: &AvailableUpdate) -> CommandResult<()> {
    let public_key = PublicKey::decode(&decode_base64(&update.pubkey)?).map_err(CommandError::update)?;
    let signature = Signature::decode(&decode_base64(&update.asset.signature)?)
        .map_err(CommandError::update)?;
    public_key
        .verify(package, &signature, true)
        .map_err(CommandError::update)?;
    let signed_version = signature
        .trusted_comment()
        .split(TRUSTED_COMMENT_SEPARATOR)
        .find_map(|field| field.strip_prefix(SIGNED_VERSION_FIELD))
        .ok_or(CommandError::update(SIGNED_VERSION_MISMATCH))?;
    if parse_version(signed_version)? != parse_version(&update.version)? {
        return Err(CommandError::update(SIGNED_VERSION_MISMATCH));
    }
    Ok(())
}

fn parse_version(version: &str) -> CommandResult<Version> {
    Version::parse(version.trim_start_matches(VERSION_PREFIX)).map_err(CommandError::update)
}

fn decode_base64(value: &str) -> CommandResult<String> {
    let bytes = STANDARD.decode(value).map_err(CommandError::update)?;
    String::from_utf8(bytes).map_err(CommandError::update)
}
