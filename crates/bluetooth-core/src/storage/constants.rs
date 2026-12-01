use std::ops::RangeInclusive;

pub const APPLICATION_NAME: &str = "bluetooth-connect";
pub const DATABASE_FILE_NAME: &str = "bluetooth-connect.sqlite";

pub const MIGRATIONS: &[&str] = &["
    CREATE TABLE devices (
        address TEXT PRIMARY KEY,
        name TEXT,
        transport TEXT NOT NULL,
        vendor_source INTEGER,
        vendor_id INTEGER,
        product_id INTEGER,
        class_of_device INTEGER,
        first_seen TEXT NOT NULL,
        last_seen TEXT NOT NULL
    );
    CREATE TABLE observations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        address TEXT NOT NULL REFERENCES devices(address) ON DELETE CASCADE,
        seen_at TEXT NOT NULL,
        connected INTEGER NOT NULL,
        rssi INTEGER,
        battery INTEGER,
        battery_left INTEGER,
        battery_right INTEGER,
        battery_case INTEGER
    );
    CREATE INDEX idx_observations_address_seen ON observations(address, seen_at DESC);
    CREATE TABLE settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
    );
", "
    CREATE TABLE device_preferences (
        address TEXT PRIMARY KEY,
        alias TEXT,
        favorite INTEGER NOT NULL DEFAULT 0
    );
"];

pub const PRAGMA_FOREIGN_KEYS: &str = "PRAGMA foreign_keys = ON";
pub const PRAGMA_USER_VERSION: &str = "user_version";

pub const UPSERT_DEVICE: &str = "
    INSERT INTO devices (address, name, transport, vendor_source, vendor_id, product_id, class_of_device, first_seen, last_seen)
    VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?8)
    ON CONFLICT(address) DO UPDATE SET
        name = COALESCE(excluded.name, devices.name),
        transport = excluded.transport,
        vendor_source = COALESCE(excluded.vendor_source, devices.vendor_source),
        vendor_id = COALESCE(excluded.vendor_id, devices.vendor_id),
        product_id = COALESCE(excluded.product_id, devices.product_id),
        class_of_device = COALESCE(excluded.class_of_device, devices.class_of_device),
        last_seen = excluded.last_seen
";

pub const INSERT_OBSERVATION: &str = "
    INSERT INTO observations (address, seen_at, connected, rssi, battery, battery_left, battery_right, battery_case)
    VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)
";

pub const SELECT_KNOWN_DEVICES: &str = "
    SELECT d.address, COALESCE(p.alias, d.name), d.first_seen, d.last_seen,
        (SELECT o.battery FROM observations o WHERE o.address = d.address AND o.battery IS NOT NULL ORDER BY o.seen_at DESC LIMIT 1),
        (SELECT COUNT(*) FROM observations o WHERE o.address = d.address)
    FROM devices d
    LEFT JOIN device_preferences p ON p.address = d.address
    ORDER BY COALESCE(p.favorite, 0) DESC, d.last_seen DESC
";

pub const DELETE_OBSERVATIONS_BEFORE: &str = "DELETE FROM observations WHERE seen_at < ?1";

pub const SELECT_PREFERENCES: &str = "SELECT address, alias, favorite FROM device_preferences";
pub const UPSERT_PREFERENCE: &str = "
    INSERT INTO device_preferences (address, alias, favorite) VALUES (?1, ?2, ?3)
    ON CONFLICT(address) DO UPDATE SET alias = excluded.alias, favorite = excluded.favorite
";
pub const ALIAS_MAX_LENGTH: usize = 64;

pub const SELECT_OBSERVATIONS: &str = "
    SELECT seen_at, connected, rssi, battery, battery_left, battery_right, battery_case
    FROM observations
    WHERE address = ?1
    ORDER BY seen_at DESC
    LIMIT ?2
";

pub const SELECT_SETTING: &str = "SELECT value FROM settings WHERE key = ?1";
pub const UPSERT_SETTING: &str = "
    INSERT INTO settings (key, value) VALUES (?1, ?2)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value
";

pub const SCAN_DURATION_KEY: &str = "scan.duration";
pub const SCAN_DURATION_DEFAULT: &str = "8";
pub const INCLUDE_NEARBY_KEY: &str = "scan.include_nearby";
pub const INCLUDE_NEARBY_DEFAULT: &str = "false";
pub const MINIMUM_RSSI_KEY: &str = "scan.minimum_rssi";
pub const MINIMUM_RSSI_DEFAULT: &str = "-100";
pub const MINIMUM_RSSI_RANGE: RangeInclusive<i16> = -127..=0;
pub const RETENTION_DAYS_KEY: &str = "history.retention_days";
pub const RETENTION_DAYS_DEFAULT: &str = "90";
pub const RETENTION_DAYS_RANGE: RangeInclusive<u32> = 0..=3650;
pub const KEEP_FOREVER_DAYS: u32 = 0;
pub const READ_VALUES_KEY: &str = "inspection.read_values";
pub const READ_VALUES_DEFAULT: &str = "true";
