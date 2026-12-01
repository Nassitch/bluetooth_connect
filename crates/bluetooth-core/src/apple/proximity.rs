use super::constants::{
    BATTERY_INDEX, BATTERY_MAX_STEP, BATTERY_PERCENT_PER_STEP, CASE_CHARGING, CHARGE_INDEX,
    FIRST_POD_CHARGING, MODEL_INDEX, NIBBLE_MASK, NIBBLE_SHIFT, PRIMARY_LEFT_FLAG,
    PROXIMITY_MIN_LENGTH, PROXIMITY_PAIRING_TYPE, SECOND_POD_CHARGING, STATUS_INDEX, TYPE_INDEX,
};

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
    pub signal: Option<i16>,
}

impl AppleProximity {
    pub fn parse(payload: &[u8], signal: Option<i16>) -> Option<Self> {
        if payload.len() < PROXIMITY_MIN_LENGTH || payload[TYPE_INDEX] != PROXIMITY_PAIRING_TYPE {
            return None;
        }
        let model_id = u16::from_le_bytes([payload[MODEL_INDEX], payload[MODEL_INDEX + 1]]);
        let batteries = payload[BATTERY_INDEX];
        let charge_flags = high_nibble(payload[CHARGE_INDEX]);
        let case_level = low_nibble(payload[CHARGE_INDEX]);
        let (left_level, right_level, left_flag, right_flag) =
            if payload[STATUS_INDEX] & PRIMARY_LEFT_FLAG != 0 {
                (low_nibble(batteries), high_nibble(batteries), FIRST_POD_CHARGING, SECOND_POD_CHARGING)
            } else {
                (high_nibble(batteries), low_nibble(batteries), SECOND_POD_CHARGING, FIRST_POD_CHARGING)
            };
        Some(Self {
            model_id,
            left: PodStatus::decode(left_level, charge_flags, left_flag),
            right: PodStatus::decode(right_level, charge_flags, right_flag),
            case: PodStatus::decode(case_level, charge_flags, CASE_CHARGING),
            signal,
        })
    }

    pub fn model_name(&self) -> Option<&'static str> {
        super::model_name(self.model_id)
    }
}

const fn high_nibble(value: u8) -> u8 {
    value >> NIBBLE_SHIFT
}

const fn low_nibble(value: u8) -> u8 {
    value & NIBBLE_MASK
}
