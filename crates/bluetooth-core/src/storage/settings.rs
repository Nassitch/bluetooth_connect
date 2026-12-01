use std::str::FromStr;

use super::constants::{
    INCLUDE_NEARBY_DEFAULT, INCLUDE_NEARBY_KEY, MINIMUM_RSSI_DEFAULT, MINIMUM_RSSI_KEY,
    MINIMUM_RSSI_RANGE, READ_VALUES_DEFAULT, READ_VALUES_KEY, RETENTION_DAYS_DEFAULT,
    RETENTION_DAYS_KEY, RETENTION_DAYS_RANGE, SCAN_DURATION_DEFAULT, SCAN_DURATION_KEY,
};
use crate::CoreError;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Setting {
    ScanDuration,
    IncludeNearby,
    MinimumRssi,
    RetentionDays,
    ReadValues,
}

impl Setting {
    pub const ALL: [Self; 5] = [
        Self::ScanDuration,
        Self::IncludeNearby,
        Self::MinimumRssi,
        Self::RetentionDays,
        Self::ReadValues,
    ];

    pub const fn key(self) -> &'static str {
        match self {
            Self::ScanDuration => SCAN_DURATION_KEY,
            Self::IncludeNearby => INCLUDE_NEARBY_KEY,
            Self::MinimumRssi => MINIMUM_RSSI_KEY,
            Self::RetentionDays => RETENTION_DAYS_KEY,
            Self::ReadValues => READ_VALUES_KEY,
        }
    }

    pub const fn default_value(self) -> &'static str {
        match self {
            Self::ScanDuration => SCAN_DURATION_DEFAULT,
            Self::IncludeNearby => INCLUDE_NEARBY_DEFAULT,
            Self::MinimumRssi => MINIMUM_RSSI_DEFAULT,
            Self::RetentionDays => RETENTION_DAYS_DEFAULT,
            Self::ReadValues => READ_VALUES_DEFAULT,
        }
    }

    pub fn parse<T: FromStr>(self, value: &str) -> Result<T, CoreError> {
        value.parse().map_err(|_| self.invalid(value))
    }

    pub fn validate(self, value: &str) -> Result<(), CoreError> {
        let valid = match self {
            Self::ScanDuration => value.parse::<u64>().is_ok_and(|seconds| seconds > 0),
            Self::IncludeNearby | Self::ReadValues => value.parse::<bool>().is_ok(),
            Self::MinimumRssi => value.parse::<i16>().is_ok_and(|rssi| MINIMUM_RSSI_RANGE.contains(&rssi)),
            Self::RetentionDays => value.parse::<u32>().is_ok_and(|days| RETENTION_DAYS_RANGE.contains(&days)),
        };
        valid.then_some(()).ok_or_else(|| self.invalid(value))
    }

    fn invalid(self, value: &str) -> CoreError {
        CoreError::InvalidSettingValue {
            key: self.key(),
            value: value.to_owned(),
        }
    }
}

impl FromStr for Setting {
    type Err = CoreError;

    fn from_str(key: &str) -> Result<Self, Self::Err> {
        Self::ALL
            .into_iter()
            .find(|setting| setting.key() == key)
            .ok_or_else(|| CoreError::UnknownSetting(key.to_owned()))
    }
}
