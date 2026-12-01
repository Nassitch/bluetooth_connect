pub const APPLE_COMPANY_ID: u16 = 0x004C;

pub const PROXIMITY_PAIRING_TYPE: u8 = 0x07;
pub const TYPE_INDEX: usize = 0;
pub const MODEL_INDEX: usize = 3;
pub const STATUS_INDEX: usize = 5;
pub const BATTERY_INDEX: usize = 6;
pub const CHARGE_INDEX: usize = 7;
pub const LID_INDEX: usize = 8;
pub const PROXIMITY_MIN_LENGTH: usize = CHARGE_INDEX + 1;

pub const PRIMARY_IN_EAR_FLAG: u8 = 0x02;
pub const BOTH_PODS_IN_CASE_FLAG: u8 = 0x04;
pub const SECONDARY_IN_EAR_FLAG: u8 = 0x08;
pub const ONE_POD_IN_CASE_FLAG: u8 = 0x10;
pub const PRIMARY_LEFT_FLAG: u8 = 0x20;
pub const PRIMARY_IN_CASE_FLAG: u8 = 0x40;
pub const ANY_POD_IN_CASE_FLAGS: u8 = BOTH_PODS_IN_CASE_FLAG | ONE_POD_IN_CASE_FLAG | PRIMARY_IN_CASE_FLAG;
pub const LID_CLOSED_FLAG: u8 = 0x08;
pub const FIRST_POD_CHARGING: u8 = 0b001;
pub const SECOND_POD_CHARGING: u8 = 0b010;
pub const CASE_CHARGING: u8 = 0b100;

pub const NIBBLE_SHIFT: u8 = 4;
pub const NIBBLE_MASK: u8 = 0x0F;
pub const BATTERY_MAX_STEP: u8 = 10;
pub const BATTERY_PERCENT_PER_STEP: u8 = 10;

pub const APPLE_MODELS: &[(u16, &str)] = &[
    (0x2002, "AirPods (1re génération)"),
    (0x200F, "AirPods (2e génération)"),
    (0x2013, "AirPods (3e génération)"),
    (0x200E, "AirPods Pro"),
    (0x2014, "AirPods Pro (2e génération)"),
    (0x2024, "AirPods Pro (2e génération, USB-C)"),
    (0x2019, "AirPods 4"),
    (0x201B, "AirPods 4 (réduction de bruit)"),
    (0x200A, "AirPods Max"),
    (0x201F, "AirPods Max (USB-C)"),
    (0x2003, "Powerbeats3"),
    (0x200B, "Powerbeats Pro"),
    (0x200C, "Beats Solo Pro"),
    (0x2005, "BeatsX"),
    (0x2006, "Beats Solo3"),
    (0x2009, "Beats Studio3"),
    (0x2010, "Beats Flex"),
    (0x2011, "Beats Studio Buds"),
    (0x2012, "Beats Fit Pro"),
];

pub const TRACKER_MINIMUM_RSSI: i16 = -80;
pub const TRACKER_TIMEOUT_SECONDS: u64 = 10;
