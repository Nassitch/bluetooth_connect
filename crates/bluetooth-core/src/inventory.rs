use crate::apple::{APPLE_COMPANY_ID, AppleProximity};
use crate::model::{Advertisement, DeviceInfo, RawScan, ScanOptions};

pub fn assemble(scan: RawScan, options: &ScanOptions) -> Vec<DeviceInfo> {
    let RawScan {
        mut devices,
        advertisements,
    } = scan;
    for advertisement in advertisements {
        absorb(&mut devices, advertisement);
    }
    devices.retain(|device| {
        device.is_associated()
            || (options.include_nearby && device.rssi.is_none_or(|rssi| rssi >= options.minimum_rssi))
    });
    devices.sort_by(|first, second| {
        second
            .connected
            .cmp(&first.connected)
            .then(second.paired.cmp(&first.paired))
            .then_with(|| first.display_name().cmp(second.display_name()))
    });
    devices
}

fn absorb(devices: &mut Vec<DeviceInfo>, advertisement: Advertisement) {
    let proximity = advertisement
        .payload_for(APPLE_COMPANY_ID)
        .and_then(|payload| AppleProximity::parse(payload, advertisement.rssi));
    if let Some(candidate) = &proximity
        && let Some(owner) = devices
            .iter_mut()
            .find(|device| device.is_associated() && device.matches_apple_model(candidate.model_id))
    {
        if owner.accepts_proximity(candidate) {
            owner.apple = proximity;
        }
        return;
    }
    match devices
        .iter_mut()
        .find(|device| device.address == advertisement.address)
    {
        Some(existing) => existing.absorb_advertisement(advertisement, proximity),
        None => devices.push(DeviceInfo::from_advertisement(advertisement, proximity)),
    }
}
