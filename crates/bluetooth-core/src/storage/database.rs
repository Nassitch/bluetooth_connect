use std::fs;
use std::path::{Path, PathBuf};
use std::str::FromStr;

use directories::ProjectDirs;
use rusqlite::{Connection, OptionalExtension, params};

use super::constants::{
    ALIAS_MAX_LENGTH, APPLICATION_NAME, DATABASE_FILE_NAME, DELETE_OBSERVATIONS_BEFORE,
    INSERT_OBSERVATION, KEEP_FOREVER_DAYS, MIGRATIONS, PRAGMA_FOREIGN_KEYS, PRAGMA_USER_VERSION,
    SELECT_KNOWN_DEVICES, SELECT_OBSERVATIONS, SELECT_PREFERENCES, SELECT_SETTING, UPSERT_DEVICE,
    UPSERT_PREFERENCE, UPSERT_SETTING,
};
use super::records::{DevicePreference, KnownDevice, Observation};
use super::settings::Setting;
use crate::model::{BluetoothAddress, DeviceInfo, InspectOptions, ScanOptions};
use crate::util::date::DateUtil;
use crate::{CoreError, CoreResult};

pub struct Database {
    connection: Connection,
    path: PathBuf,
}

impl Database {
    pub fn default_path() -> CoreResult<PathBuf> {
        ProjectDirs::from("", "", APPLICATION_NAME)
            .map(|directories| directories.data_dir().join(DATABASE_FILE_NAME))
            .ok_or(CoreError::DataDirectoryUnavailable)
    }

    pub fn open_default() -> CoreResult<Self> {
        Self::open(&Self::default_path()?)
    }

    pub fn open(path: &Path) -> CoreResult<Self> {
        if let Some(parent) = path.parent() {
            fs::create_dir_all(parent)?;
        }
        let mut database = Self {
            connection: Connection::open(path)?,
            path: path.to_path_buf(),
        };
        database.connection.execute_batch(PRAGMA_FOREIGN_KEYS)?;
        database.migrate()?;
        Ok(database)
    }

    pub fn path(&self) -> &Path {
        &self.path
    }

    fn migrate(&mut self) -> CoreResult<()> {
        let applied: u32 =
            self.connection
                .pragma_query_value(None, PRAGMA_USER_VERSION, |row| row.get(0))?;
        let transaction = self.connection.transaction()?;
        for (version, migration) in (1u32..).zip(MIGRATIONS.iter()).skip(applied as usize) {
            transaction.execute_batch(migration)?;
            transaction.pragma_update(None, PRAGMA_USER_VERSION, version)?;
        }
        transaction.commit()?;
        Ok(())
    }

    pub fn record_scan(&mut self, devices: &[DeviceInfo]) -> CoreResult<()> {
        let seen_at = DateUtil::to_storage(&DateUtil::now());
        let retention_days: u32 = self.value(Setting::RetentionDays)?;
        let transaction = self.connection.transaction()?;
        if retention_days != KEEP_FOREVER_DAYS {
            let threshold = DateUtil::to_storage(&DateUtil::days_ago(retention_days)?);
            transaction.execute(DELETE_OBSERVATIONS_BEFORE, params![threshold])?;
        }
        for device in devices.iter().filter(|device| device.is_associated()) {
            let address = device.address.to_string();
            let identity = device.identity;
            let apple = device.apple.as_ref();
            transaction.execute(
                UPSERT_DEVICE,
                params![
                    address,
                    device.name,
                    device.transport.code(),
                    identity.map(|value| value.source.code()),
                    identity.map(|value| value.vendor_id),
                    identity.map(|value| value.product_id),
                    device.class_of_device.map(|class| class.raw()),
                    seen_at,
                ],
            )?;
            transaction.execute(
                INSERT_OBSERVATION,
                params![
                    address,
                    seen_at,
                    device.connected,
                    device.rssi,
                    device.battery_percent,
                    apple.and_then(|status| status.left.battery_percent),
                    apple.and_then(|status| status.right.battery_percent),
                    apple.and_then(|status| status.case.battery_percent),
                ],
            )?;
        }
        transaction.commit()?;
        Ok(())
    }

    pub fn known_devices(&self) -> CoreResult<Vec<KnownDevice>> {
        let mut statement = self.connection.prepare(SELECT_KNOWN_DEVICES)?;
        let rows = statement.query_map([], |row| {
            Ok((
                row.get::<_, String>(0)?,
                row.get::<_, Option<String>>(1)?,
                row.get::<_, String>(2)?,
                row.get::<_, String>(3)?,
                row.get::<_, Option<u8>>(4)?,
                row.get::<_, u32>(5)?,
            ))
        })?;
        rows.map(|row| {
            let (address, name, first_seen, last_seen, last_battery, observation_count) = row?;
            Ok(KnownDevice {
                address: address.parse()?,
                name,
                first_seen: DateUtil::from_storage(&first_seen)?,
                last_seen: DateUtil::from_storage(&last_seen)?,
                last_battery,
                observation_count,
            })
        })
        .collect()
    }

    pub fn observations(&self, address: &str, limit: u32) -> CoreResult<Vec<Observation>> {
        let normalized = address.parse::<BluetoothAddress>()?.to_string();
        let mut statement = self.connection.prepare(SELECT_OBSERVATIONS)?;
        let rows = statement.query_map(params![normalized, limit], |row| {
            Ok((
                row.get::<_, String>(0)?,
                row.get(1)?,
                row.get(2)?,
                row.get(3)?,
                row.get(4)?,
                row.get(5)?,
                row.get(6)?,
            ))
        })?;
        rows.map(|row| {
            let (seen_at, connected, rssi, battery, battery_left, battery_right, battery_case) = row?;
            Ok(Observation {
                seen_at: DateUtil::from_storage(&seen_at)?,
                connected,
                rssi,
                battery,
                battery_left,
                battery_right,
                battery_case,
            })
        })
        .collect()
    }

    pub fn setting(&self, setting: Setting) -> CoreResult<String> {
        Ok(self
            .connection
            .query_row(SELECT_SETTING, params![setting.key()], |row| row.get(0))
            .optional()?
            .unwrap_or_else(|| setting.default_value().to_owned()))
    }

    pub fn set_setting(&self, setting: Setting, value: &str) -> CoreResult<()> {
        setting.validate(value)?;
        self.connection
            .execute(UPSERT_SETTING, params![setting.key(), value])?;
        Ok(())
    }

    pub fn value<T: FromStr>(&self, setting: Setting) -> CoreResult<T> {
        setting.parse(&self.setting(setting)?)
    }

    pub fn scan_options(
        &self,
        duration_seconds: Option<u64>,
        include_nearby: Option<bool>,
    ) -> CoreResult<ScanOptions> {
        Ok(ScanOptions {
            duration: DateUtil::seconds(
                duration_seconds.map_or_else(|| self.value(Setting::ScanDuration), Ok)?,
            ),
            include_nearby: include_nearby.map_or_else(|| self.value(Setting::IncludeNearby), Ok)?,
            minimum_rssi: self.value(Setting::MinimumRssi)?,
        })
    }

    pub fn inspect_options(&self) -> CoreResult<InspectOptions> {
        Ok(InspectOptions {
            read_values: self.value(Setting::ReadValues)?,
        })
    }

    pub fn preferences(&self) -> CoreResult<Vec<DevicePreference>> {
        let mut statement = self.connection.prepare(SELECT_PREFERENCES)?;
        let rows = statement.query_map([], |row| {
            Ok((
                row.get::<_, String>(0)?,
                row.get::<_, Option<String>>(1)?,
                row.get::<_, bool>(2)?,
            ))
        })?;
        rows.map(|row| {
            let (address, alias, favorite) = row?;
            Ok(DevicePreference {
                address: address.parse()?,
                alias,
                favorite,
            })
        })
        .collect()
    }

    pub fn preference(&self, address: BluetoothAddress) -> CoreResult<Option<DevicePreference>> {
        Ok(self
            .preferences()?
            .into_iter()
            .find(|preference| preference.address == address))
    }

    pub fn save_preference(&self, preference: &DevicePreference) -> CoreResult<DevicePreference> {
        let alias = preference
            .alias
            .as_deref()
            .map(str::trim)
            .filter(|alias| !alias.is_empty());
        if alias.is_some_and(|alias| alias.chars().count() > ALIAS_MAX_LENGTH) {
            return Err(CoreError::AliasTooLong {
                max: ALIAS_MAX_LENGTH,
            });
        }
        self.connection.execute(
            UPSERT_PREFERENCE,
            params![preference.address.to_string(), alias, preference.favorite],
        )?;
        Ok(DevicePreference {
            address: preference.address,
            alias: alias.map(str::to_owned),
            favorite: preference.favorite,
        })
    }
}
