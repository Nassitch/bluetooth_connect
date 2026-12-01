mod advertisements;
mod buffer;
mod constants;
mod gatt;
mod guid;
mod inspect;
mod nodes;
mod paired;
mod properties;
mod rfcomm;
mod service_nodes;
mod types;

use std::thread;
use std::time::{Duration, Instant};

pub use self::advertisements::watch;
pub use self::inspect::inspect;

use self::advertisements::AdvertisementCollector;
use self::types::ServiceNode;
use crate::CoreResult;
use crate::model::{DeviceInfo, RawScan};

pub fn collect(duration: Duration) -> CoreResult<RawScan> {
    let started = Instant::now();
    let collector = AdvertisementCollector::start()?;
    let mut devices = paired::paired_devices()?;
    for node in service_nodes::present_service_nodes()? {
        attach(&mut devices, node);
    }
    thread::sleep(duration.saturating_sub(started.elapsed()));
    Ok(RawScan {
        devices,
        advertisements: collector.finish()?,
    })
}

fn attach(devices: &mut [DeviceInfo], node: ServiceNode) {
    let Some(device) = devices.iter_mut().find(|device| device.address == node.address) else {
        return;
    };
    device.add_service(node.service);
    if device.identity.is_none() {
        device.identity = node.identity;
    }
    if let Some(level) = node.battery_percent {
        device.merge_battery(level);
    }
}
