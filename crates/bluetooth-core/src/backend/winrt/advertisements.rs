use std::collections::hash_map::Entry;
use std::sync::Arc;

use windows::Devices::Bluetooth::Advertisement::{
    BluetoothLEAdvertisementReceivedEventArgs, BluetoothLEAdvertisementWatcher,
    BluetoothLEScanningMode,
};
use windows::Foundation::TypedEventHandler;

use super::buffer::read_bytes;
use super::types::AdvertisementMap;
use crate::CoreResult;
use crate::model::{Advertisement, BluetoothAddress, ManufacturerData};

pub struct AdvertisementCollector {
    watcher: BluetoothLEAdvertisementWatcher,
    collected: AdvertisementMap,
}

impl AdvertisementCollector {
    pub fn start() -> CoreResult<Self> {
        let watcher = BluetoothLEAdvertisementWatcher::new()?;
        watcher.SetScanningMode(BluetoothLEScanningMode::Active)?;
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
