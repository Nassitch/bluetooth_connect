use std::time::Duration;

pub const CHECK_TIMEOUT: Duration = Duration::from_secs(10);

#[cfg(target_os = "android")]
pub const UPDATER_PLUGIN: &str = "updater";
#[cfg(target_os = "android")]
pub const ANDROID_PLATFORM: &str = "android-aarch64";
#[cfg(target_os = "android")]
pub const UPDATE_DIRECTORY: &str = "updates";
#[cfg(target_os = "android")]
pub const APK_FILE_NAME: &str = "bluetooth-connect.apk";
#[cfg(target_os = "android")]
pub const VERSION_PREFIX: char = 'v';
#[cfg(target_os = "android")]
pub const TRUSTED_COMMENT_SEPARATOR: char = '\t';
#[cfg(target_os = "android")]
pub const SIGNED_VERSION_FIELD: &str = "version:";
#[cfg(target_os = "android")]
pub const UPDATER_CONFIG_MISSING: &str = "configuration du module de mise à jour introuvable";
#[cfg(target_os = "android")]
pub const ENDPOINT_MISSING: &str = "aucune adresse de mise à jour configurée";
#[cfg(target_os = "android")]
pub const SIGNED_VERSION_MISMATCH: &str =
    "la version signée ne correspond pas à la version annoncée";
