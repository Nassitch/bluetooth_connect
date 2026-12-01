use std::collections::hash_map::Entry;
use std::sync::Arc;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::mpsc::Sender;
use std::thread;

use windows::Devices::Bluetooth::Advertisement::{
    BluetoothLEAdvertisementReceivedEventArgs, BluetoothLEAdvertisementWatcher,
    BluetoothLEAdvertisementWatcherStatus, BluetoothLEScanningMode,
};
use windows::Foundation::TypedEventHandler;

use super::buffer::read_bytes;
use super::constants::{WATCHER_ABORTED, WATCH_POLL_MILLISECONDS};
use super::types::AdvertisementMap;
use crate::model::{Advertisement, BluetoothAddress, ManufacturerData};
use crate::util::date::DateUtil;
use crate::{CoreError, CoreResult};

pub struct AdvertisementCollector {
    watcher: BluetoothLEAdvertisementWatcher,
    collected: AdvertisementMap,
}

pub fn watch(sender: Sender<Advertisement>) -> CoreResult<()> {
    let watcher = active_watcher()?;
    let closed = Arc::new(AtomicBool::new(false));
    let flag = Arc::clone(&closed);
    watcher.Received(&TypedEventHandler::new(
        move |_, args: windows::core::Ref<BluetoothLEAdvertisementReceivedEventArgs>| {
            if let Some(args) = args.as_ref()
                && sender.send(read(args)?).is_err()
            {
                flag.store(true, Ordering::Relaxed);
            }
            Ok(())
        },
    ))?;
    watcher.Start()?;
    let poll = DateUtil::milliseconds(WATCH_POLL_MILLISECONDS);
    while !closed.load(Ordering::Relaxed) {
        if watcher.Status()? == BluetoothLEAdvertisementWatcherStatus::Aborted {
            return Err(CoreError::Bluetooth(WATCHER_ABORTED.to_owned()));
        }
        thread::sleep(poll);
    }
    watcher.Stop()?;
    Ok(())
}

fn active_watcher() -> CoreResult<BluetoothLEAdvertisementWatcher> {
    let watcher = BluetoothLEAdvertisementWatcher::new()?;
    watcher.SetScanningMode(BluetoothLEScanningMode::Active)?;
    Ok(watcher)
}

impl AdvertisementCollector {
    pub fn start() -> CoreResult<Self> {
        let watcher = active_watcher()?;
        let collected = AdvertisementMap::default();
        let sink = Arc::clone(&collected);
        watcher.Received(&TypedEventHandler::new(
            move |_, args: windows::core::Ref<BluetoothLEAdvertisementReceivedEventArgs>| {
                if let Some(args) = args.as_ref() {
                    store(&sink, read(args)?);
                }
                Ok(())
            },
        ))?;
        watcher.Start()?;
        Ok(Self { watcher, collected })
    }

    pub fn finish(self) -> CoreResult<Vec<Advertisement>> {
        self.watcher.Stop()?;
        Ok(self
            .collected
            .lock()
            .map(|mut entries| entries.drain().map(|(_, advertisement)| advertisement).collect())
            .unwrap_or_default())
    }
}

fn read(args: &BluetoothLEAdvertisementReceivedEventArgs) -> windows::core::Result<Advertisement> {
    let content = args.Advertisement()?;
    let name = content.LocalName()?;
    let mut manufacturer_data = Vec::new();
    for entry in content.ManufacturerData()? {
        manufacturer_data.push(ManufacturerData {
            company_id: entry.CompanyId()?,
            payload: read_bytes(&entry.Data()?)?,
        });
    }
    Ok(Advertisement {
        address: BluetoothAddress::from_u64(args.BluetoothAddress()?),
        name: (!name.is_empty()).then(|| name.to_string_lossy()),
        rssi: Some(args.RawSignalStrengthInDBm()?),
        manufacturer_data,
    })
}

fn store(sink: &AdvertisementMap, incoming: Advertisement) {
    let Ok(mut entries) = sink.lock() else {
        return;
    };
    match entries.entry(incoming.address) {
        Entry::Occupied(mut existing) => existing.get_mut().merge(incoming),
        Entry::Vacant(slot) => {
            slot.insert(incoming);
        }
    }
}
