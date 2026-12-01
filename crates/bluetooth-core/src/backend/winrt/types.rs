use std::collections::HashMap;
use std::sync::{Arc, Mutex};

use uuid::Uuid;

use crate::bluetooth::DeviceIdentity;
use crate::model::{Advertisement, BluetoothAddress};

pub type AdvertisementMap = Arc<Mutex<HashMap<BluetoothAddress, Advertisement>>>;

pub struct ServiceNode {
    pub address: BluetoothAddress,
    pub service: Uuid,
    pub identity: Option<DeviceIdentity>,
    pub battery_percent: Option<u8>,
}
