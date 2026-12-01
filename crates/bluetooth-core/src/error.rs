use thiserror::Error;

#[derive(Debug, Error)]
pub enum CoreError {
    #[error("erreur de base de données : {0}")]
    Database(#[from] rusqlite::Error),
    #[error("erreur Bluetooth : {0}")]
    Bluetooth(String),
    #[error("l'adaptateur Bluetooth est éteint")]
    AdapterPoweredOff,
    #[error("plateforme non prise en charge pour le moment : {0}")]
    UnsupportedPlatform(&'static str),
    #[error("répertoire de données introuvable")]
    DataDirectoryUnavailable,
    #[error("erreur d'entrée/sortie : {0}")]
    Io(#[from] std::io::Error),
    #[error("horodatage invalide : {0}")]
    Timestamp(#[from] jiff::Error),
    #[error("adresse Bluetooth invalide : {0}")]
    InvalidAddress(String),
    #[error("réglage inconnu : {0}")]
    UnknownSetting(String),
    #[error("valeur invalide pour {key} : {value}")]
    InvalidSettingValue { key: &'static str, value: String },
    #[error("nom personnalisé trop long ({max} caractères maximum)")]
    AliasTooLong { max: usize },
}

pub type CoreResult<T> = Result<T, CoreError>;

#[cfg(target_os = "linux")]
impl From<bluer::Error> for CoreError {
    fn from(error: bluer::Error) -> Self {
        Self::Bluetooth(error.to_string())
    }
}

#[cfg(windows)]
impl From<windows::core::Error> for CoreError {
    fn from(error: windows::core::Error) -> Self {
        Self::Bluetooth(error.message().to_string())
    }
}
