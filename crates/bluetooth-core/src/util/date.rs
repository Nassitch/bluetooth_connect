use std::time::Duration;

use jiff::{SignedDuration, Timestamp};
use jiff::tz::TimeZone;

use super::constants::HOURS_PER_DAY;
use crate::CoreResult;

const DISPLAY_FORMAT: &str = "%d/%m/%Y %H:%M:%S";
const ISO_MILLISECONDS_FORMAT: &str = "%Y-%m-%dT%H:%M:%S%.3fZ";

pub struct DateUtil;

impl DateUtil {
    pub fn now() -> Timestamp {
        Timestamp::now()
    }

    pub fn seconds(amount: u64) -> Duration {
        Duration::from_secs(amount)
    }

    pub fn milliseconds(amount: u64) -> Duration {
        Duration::from_millis(amount)
    }

    pub fn days(amount: u32) -> SignedDuration {
        SignedDuration::from_hours(i64::from(amount) * HOURS_PER_DAY)
    }

    pub fn days_ago(amount: u32) -> CoreResult<Timestamp> {
        Ok(Self::now().checked_sub(Self::days(amount))?)
    }

    pub fn from_unix_seconds(seconds: i64) -> CoreResult<Timestamp> {
        Ok(Timestamp::from_second(seconds)?)
    }

    pub fn to_storage(timestamp: &Timestamp) -> String {
        timestamp.to_string()
    }

    pub fn from_storage(value: &str) -> CoreResult<Timestamp> {
        Ok(value.parse()?)
    }

    pub fn to_iso(timestamp: &Timestamp) -> String {
        timestamp.strftime(ISO_MILLISECONDS_FORMAT).to_string()
    }

    pub fn format_local(timestamp: &Timestamp) -> String {
        timestamp
            .to_zoned_datetime(TimeZone::system())
            .strftime(DISPLAY_FORMAT)
            .to_string()
    }
}
