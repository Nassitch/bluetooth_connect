use std::time::{Duration, Instant};

use super::AppleProximity;
use super::constants::{TRACKER_MINIMUM_RSSI, TRACKER_TIMEOUT_SECONDS};
use crate::util::date::DateUtil;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum AirPodsChange {
    Updated,
    CaseOpened,
}

#[derive(Debug)]
struct Sighting {
    proximity: AppleProximity,
    seen_at: Instant,
}

#[derive(Debug)]
pub struct AirPodsTracker {
    current: Option<Sighting>,
    timeout: Duration,
}

impl Default for AirPodsTracker {
    fn default() -> Self {
        Self {
            current: None,
            timeout: DateUtil::seconds(TRACKER_TIMEOUT_SECONDS),
        }
    }
}

impl AirPodsTracker {
    pub fn current(&self) -> Option<&AppleProximity> {
        self.current.as_ref().map(|sighting| &sighting.proximity)
    }

    pub fn observe(&mut self, candidate: AppleProximity, now: Instant) -> Option<AirPodsChange> {
        if candidate.signal.is_some_and(|signal| signal < TRACKER_MINIMUM_RSSI) {
            return None;
        }
        let previous = self.current.take();
        if let Some(sighting) = &previous
            && sighting.proximity.model_id != candidate.model_id
            && !self.expired(sighting, now)
            && candidate.signal <= sighting.proximity.signal
        {
            self.current = previous;
            return None;
        }
        let previous = previous.map(|sighting| sighting.proximity);
        let change = if candidate.case_opened_since(previous.as_ref()) {
            Some(AirPodsChange::CaseOpened)
        } else {
            previous
                .as_ref()
                .is_none_or(|previous| !previous.same_state(&candidate))
                .then_some(AirPodsChange::Updated)
        };
        self.current = Some(Sighting {
            proximity: candidate,
            seen_at: now,
        });
        change
    }

    pub fn expire(&mut self, now: Instant) -> bool {
        let lost = self
            .current
            .as_ref()
            .is_some_and(|sighting| self.expired(sighting, now));
        if lost {
            self.current = None;
        }
        lost
    }

    fn expired(&self, sighting: &Sighting, now: Instant) -> bool {
        now.saturating_duration_since(sighting.seen_at) > self.timeout
    }
}

#[cfg(test)]
mod tests {
    use std::time::Instant;

    use super::{AirPodsChange, AirPodsTracker};
    use crate::apple::AppleProximity;
    use crate::util::date::DateUtil;

    const IN_EARS: [u8; 9] = [0x07, 0x19, 0x01, 0x14, 0x20, 0x2B, 0x98, 0x05, 0x00];
    const CASE_OPEN: [u8; 9] = [0x07, 0x19, 0x01, 0x14, 0x20, 0x55, 0x87, 0x36, 0x31];

    fn proximity(payload: &[u8], signal: i16) -> AppleProximity {
        AppleProximity::parse(payload, Some(signal)).unwrap()
    }

    #[test]
    fn reports_case_opening_once() {
        let mut tracker = AirPodsTracker::default();
        let now = Instant::now();
        assert_eq!(tracker.observe(proximity(&CASE_OPEN, -50), now), Some(AirPodsChange::CaseOpened));
        assert_eq!(tracker.observe(proximity(&CASE_OPEN, -45), now), None);
        assert_eq!(tracker.observe(proximity(&IN_EARS, -45), now), Some(AirPodsChange::Updated));
    }

    #[test]
    fn ignores_distant_devices_and_expires_silent_ones() {
        let mut tracker = AirPodsTracker::default();
        let now = Instant::now();
        assert_eq!(tracker.observe(proximity(&IN_EARS, -95), now), None);
        assert_eq!(tracker.observe(proximity(&IN_EARS, -50), now), Some(AirPodsChange::Updated));
        assert!(!tracker.expire(now));
        assert!(tracker.expire(now + DateUtil::seconds(60)));
        assert!(tracker.current().is_none());
    }
}
