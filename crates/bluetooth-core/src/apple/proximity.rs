use super::APPLE_COMPANY_ID;
use super::constants::{
    ANY_POD_IN_CASE_FLAGS, BATTERY_INDEX, BATTERY_MAX_STEP, BATTERY_PERCENT_PER_STEP, CASE_CHARGING,
    CHARGE_INDEX, FIRST_POD_CHARGING, LID_CLOSED_FLAG, LID_INDEX, MODEL_INDEX, NIBBLE_MASK,
    NIBBLE_SHIFT, PRIMARY_IN_CASE_FLAG, PRIMARY_IN_EAR_FLAG, PRIMARY_LEFT_FLAG, PROXIMITY_MIN_LENGTH,
    PROXIMITY_PAIRING_TYPE, SECOND_POD_CHARGING, SECONDARY_IN_EAR_FLAG, STATUS_INDEX, TYPE_INDEX,
};
use crate::model::Advertisement;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct PodStatus {
    pub battery_percent: Option<u8>,
    pub charging: bool,
}

impl PodStatus {
    fn decode(nibble: u8, charge_flags: u8, charging_flag: u8) -> Self {
        Self {
            battery_percent: (nibble <= BATTERY_MAX_STEP).then(|| nibble * BATTERY_PERCENT_PER_STEP),
            charging: charge_flags & charging_flag != 0,
        }
    }
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct AppleProximity {
    pub model_id: u16,
    pub left: PodStatus,
    pub right: PodStatus,
    pub case: PodStatus,
    pub left_in_ear: bool,
    pub right_in_ear: bool,
    pub lid_open: Option<bool>,
    pub signal: Option<i16>,
}

impl AppleProximity {
    pub fn parse(payload: &[u8], signal: Option<i16>) -> Option<Self> {
        if payload.len() < PROXIMITY_MIN_LENGTH || payload[TYPE_INDEX] != PROXIMITY_PAIRING_TYPE {
            return None;
        }
        let model_id = u16::from_le_bytes([payload[MODEL_INDEX], payload[MODEL_INDEX + 1]]);
        let status = payload[STATUS_INDEX];
        let batteries = payload[BATTERY_INDEX];
        let charge_flags = high_nibble(payload[CHARGE_INDEX]);
        let case_level = low_nibble(payload[CHARGE_INDEX]);
        let (left_level, right_level, left_flag, right_flag) = if status & PRIMARY_LEFT_FLAG != 0 {
            (low_nibble(batteries), high_nibble(batteries), FIRST_POD_CHARGING, SECOND_POD_CHARGING)
        } else {
            (high_nibble(batteries), low_nibble(batteries), SECOND_POD_CHARGING, FIRST_POD_CHARGING)
        };
        let (left_ear_flag, right_ear_flag) =
            if (status & PRIMARY_LEFT_FLAG != 0) == (status & PRIMARY_IN_CASE_FLAG != 0) {
                (SECONDARY_IN_EAR_FLAG, PRIMARY_IN_EAR_FLAG)
            } else {
                (PRIMARY_IN_EAR_FLAG, SECONDARY_IN_EAR_FLAG)
            };
        let lid_open = (status & ANY_POD_IN_CASE_FLAGS != 0)
            .then(|| payload.get(LID_INDEX).map(|lid| lid & LID_CLOSED_FLAG == 0))
            .flatten();
        Some(Self {
            model_id,
            left: PodStatus::decode(left_level, charge_flags, left_flag),
            right: PodStatus::decode(right_level, charge_flags, right_flag),
            case: PodStatus::decode(case_level, charge_flags, CASE_CHARGING),
            left_in_ear: status & left_ear_flag != 0,
            right_in_ear: status & right_ear_flag != 0,
            lid_open,
            signal,
        })
    }

    pub fn from_advertisement(advertisement: &Advertisement) -> Option<Self> {
        advertisement
            .payload_for(APPLE_COMPANY_ID)
            .and_then(|payload| Self::parse(payload, advertisement.rssi))
    }

    pub fn model_name(&self) -> Option<&'static str> {
        super::model_name(self.model_id)
    }

    pub fn case_opened_since(&self, previous: Option<&Self>) -> bool {
        self.lid_open == Some(true) && previous.is_none_or(|previous| previous.lid_open != Some(true))
    }

    pub fn same_state(&self, other: &Self) -> bool {
        Self {
            signal: other.signal,
            ..self.clone()
        } == *other
    }
}

const fn high_nibble(value: u8) -> u8 {
    value >> NIBBLE_SHIFT
}

const fn low_nibble(value: u8) -> u8 {
    value & NIBBLE_MASK
}

#[cfg(test)]
mod tests {
    use super::AppleProximity;

    const PRIMARY_LEFT_BOTH_IN_EAR: [u8; 9] = [0x07, 0x19, 0x01, 0x14, 0x20, 0x2B, 0x98, 0x05, 0x00];
    const PRIMARY_RIGHT_IN_CASE_LID_OPEN: [u8; 9] = [0x07, 0x19, 0x01, 0x0F, 0x20, 0x55, 0x87, 0x36, 0x31];
    const LID_CLOSED: [u8; 9] = [0x07, 0x19, 0x01, 0x0F, 0x20, 0x55, 0x87, 0x36, 0x39];

    #[test]
    fn decodes_batteries_and_in_ear_when_left_is_primary() {
        let proximity = AppleProximity::parse(&PRIMARY_LEFT_BOTH_IN_EAR, Some(-50)).unwrap();
        assert_eq!(proximity.model_id, 0x2014);
        assert_eq!(proximity.left.battery_percent, Some(80));
        assert_eq!(proximity.right.battery_percent, Some(90));
        assert_eq!(proximity.case.battery_percent, Some(50));
        assert!(proximity.left_in_ear);
        assert!(proximity.right_in_ear);
        assert_eq!(proximity.lid_open, None);
    }

    #[test]
    fn decodes_open_case_when_right_is_primary() {
        let proximity = AppleProximity::parse(&PRIMARY_RIGHT_IN_CASE_LID_OPEN, None).unwrap();
        assert_eq!(proximity.left.battery_percent, Some(80));
        assert_eq!(proximity.right.battery_percent, Some(70));
        assert_eq!(proximity.case.battery_percent, Some(60));
        assert!(proximity.left.charging);
        assert!(proximity.right.charging);
        assert!(!proximity.left_in_ear);
        assert!(!proximity.right_in_ear);
        assert_eq!(proximity.lid_open, Some(true));
    }

    #[test]
    fn detects_closed_lid() {
        let proximity = AppleProximity::parse(&LID_CLOSED, None).unwrap();
        assert_eq!(proximity.lid_open, Some(false));
    }
}
