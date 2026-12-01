pub const USB_MODALIAS_SOURCE: &str = "usb";
pub const BLUETOOTH_MODALIAS_SOURCE: &str = "bluetooth";

pub const BLUEZ_SOURCE: &str = "BlueZ";
pub const SDP_NOTICE_CONTEXT: &str = "Attributs SDP";
pub const SDP_NOTICE: &str = "BlueZ n'expose que les UUID des services ; utiliser « sdptool browse » pour les attributs bruts";
pub const GATT_FAILURE: &str = "Lecture GATT impossible";
pub const ENTRY_SEPARATOR: &str = " ; ";

pub const PROPERTY_LABELS: &[(&str, &str)] = &[
    ("Alias", "Alias"),
    ("Icon", "Icône"),
    ("Appearance", "Apparence BLE"),
    ("Trusted", "Approuvé"),
    ("Blocked", "Bloqué"),
    ("WakeAllowed", "Peut réveiller l'ordinateur"),
    ("LegacyPairing", "Appairage hérité (avant 2.1)"),
    ("TxPower", "Puissance d'émission"),
    ("ServicesResolved", "Services résolus"),
    ("Modalias", "Modalias"),
    ("AdvertisingFlags", "Drapeaux d'annonce"),
    ("ManufacturerData", "Données fabricant"),
    ("ServiceData", "Données de service"),
];
