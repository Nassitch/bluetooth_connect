use windows::Devices::Bluetooth::GenericAttributeProfile::GattCharacteristicProperties;

use crate::model::CharacteristicProperty;

pub const SERVICE_NODE_FILTER: &str = r#"System.Devices.DeviceInstanceId:~<"BTHENUM\{""#;
pub const INSTANCE_ID_PROPERTY: &str = "System.Devices.DeviceInstanceId";
pub const PRESENT_PROPERTY: &str = "System.Devices.Present";
pub const BATTERY_PROPERTY: &str = "{104EA319-6EE2-4701-BD47-8DDBF425BBE5} 2";

pub const SERVICE_UUID_START: char = '{';
pub const SERVICE_UUID_END: char = '}';
pub const INSTANCE_SEGMENT_SEPARATOR: char = '\\';
pub const INSTANCE_FIELD_SEPARATOR: char = '&';
pub const INSTANCE_SUFFIX_SEPARATOR: char = '_';

pub const VENDOR_MARKER: &str = "VID&";
pub const VENDOR_FIELD_LENGTH: usize = 8;
pub const PRODUCT_MARKER: &str = "PID&";
pub const PRODUCT_FIELD_LENGTH: usize = 4;
pub const VENDOR_SOURCE_SHIFT: u32 = 16;
pub const VENDOR_ID_MASK: u32 = 0xFFFF;
pub const HEX_RADIX: u32 = 16;

pub const INSTANCE_ID_CONTAINS_FILTER: &str = "System.Devices.DeviceInstanceId:~~";
pub const PRODUCT_VERSION_PROPERTY: &str = "{2BD67D8B-8BEB-48D5-87E0-6CDA3428040A} 9";

pub const NODE_PROPERTIES: &[&str] = &[
    "{2BD67D8B-8BEB-48D5-87E0-6CDA3428040A} 1",
    "{2BD67D8B-8BEB-48D5-87E0-6CDA3428040A} 2",
    "{2BD67D8B-8BEB-48D5-87E0-6CDA3428040A} 3",
    "{2BD67D8B-8BEB-48D5-87E0-6CDA3428040A} 4",
    "{2BD67D8B-8BEB-48D5-87E0-6CDA3428040A} 5",
    "{2BD67D8B-8BEB-48D5-87E0-6CDA3428040A} 6",
    "{2BD67D8B-8BEB-48D5-87E0-6CDA3428040A} 7",
    "{2BD67D8B-8BEB-48D5-87E0-6CDA3428040A} 8",
    "{2BD67D8B-8BEB-48D5-87E0-6CDA3428040A} 9",
    "{A45C254E-DF1C-4EFD-8020-67D146A850E0} 2",
    "{A45C254E-DF1C-4EFD-8020-67D146A850E0} 3",
    "{A45C254E-DF1C-4EFD-8020-67D146A850E0} 6",
    "{A45C254E-DF1C-4EFD-8020-67D146A850E0} 9",
    "{A45C254E-DF1C-4EFD-8020-67D146A850E0} 13",
    "{A45C254E-DF1C-4EFD-8020-67D146A850E0} 14",
    "{A8B865DD-2E3D-4094-AD97-E593A70C75D6} 2",
    "{A8B865DD-2E3D-4094-AD97-E593A70C75D6} 3",
    "{A8B865DD-2E3D-4094-AD97-E593A70C75D6} 9",
    BATTERY_PROPERTY,
];

pub const ASSOCIATION_PROPERTIES: &[&str] = &[
    "System.Devices.Aep.DeviceAddress",
    "System.Devices.Aep.IsConnected",
    "System.Devices.Aep.IsPaired",
    "System.Devices.Aep.IsPresent",
    "System.Devices.Aep.CanPair",
    "System.Devices.Aep.Manufacturer",
    "System.Devices.Aep.ModelName",
    "System.Devices.Aep.ModelId",
    "System.Devices.Aep.SignalStrength",
    "System.Devices.Aep.ContainerId",
    "System.Devices.Aep.ProtocolId",
    "System.Devices.Aep.Category",
    "System.Devices.Aep.Bluetooth.LastSeenTime",
    "System.Devices.Aep.Bluetooth.Le.Appearance",
    "System.Devices.Aep.Bluetooth.Le.IsConnectable",
];

pub const PROPERTY_LABELS: &[(&str, &str)] = &[
    ("{2BD67D8B-8BEB-48D5-87E0-6CDA3428040A} 3", "Drapeaux Bluetooth"),
    ("{2BD67D8B-8BEB-48D5-87E0-6CDA3428040A} 4", "Fabricant Bluetooth"),
    ("{2BD67D8B-8BEB-48D5-87E0-6CDA3428040A} 5", "Numéro de modèle Bluetooth"),
    ("{2BD67D8B-8BEB-48D5-87E0-6CDA3428040A} 6", "Source de l'identifiant fabricant"),
    ("{2BD67D8B-8BEB-48D5-87E0-6CDA3428040A} 7", "Identifiant fabricant (VID)"),
    ("{2BD67D8B-8BEB-48D5-87E0-6CDA3428040A} 8", "Identifiant produit (PID)"),
    ("{2BD67D8B-8BEB-48D5-87E0-6CDA3428040A} 9", "Version produit (DID)"),
    ("{A45C254E-DF1C-4EFD-8020-67D146A850E0} 2", "Description"),
    ("{A45C254E-DF1C-4EFD-8020-67D146A850E0} 3", "Identifiants matériels"),
    ("{A45C254E-DF1C-4EFD-8020-67D146A850E0} 6", "Service pilote"),
    ("{A45C254E-DF1C-4EFD-8020-67D146A850E0} 9", "Classe de périphérique"),
    ("{A45C254E-DF1C-4EFD-8020-67D146A850E0} 13", "Fabricant du pilote"),
    ("{A45C254E-DF1C-4EFD-8020-67D146A850E0} 14", "Nom convivial"),
    ("{A8B865DD-2E3D-4094-AD97-E593A70C75D6} 2", "Date du pilote"),
    ("{A8B865DD-2E3D-4094-AD97-E593A70C75D6} 3", "Version du pilote"),
    ("{A8B865DD-2E3D-4094-AD97-E593A70C75D6} 9", "Éditeur du pilote"),
    (BATTERY_PROPERTY, "Batterie"),
    ("System.ItemNameDisplay", "Nom affiché"),
    ("System.Devices.DeviceInstanceId", "Identifiant d'instance"),
    ("System.Devices.Present", "Présent"),
    ("System.Devices.Aep.DeviceAddress", "Adresse"),
    ("System.Devices.Aep.IsConnected", "Connecté"),
    ("System.Devices.Aep.IsPaired", "Appairé"),
    ("System.Devices.Aep.IsPresent", "Présent"),
    ("System.Devices.Aep.CanPair", "Appairage possible"),
    ("System.Devices.Aep.Manufacturer", "Fabricant"),
    ("System.Devices.Aep.ModelName", "Nom du modèle"),
    ("System.Devices.Aep.ModelId", "Identifiant du modèle"),
    ("System.Devices.Aep.SignalStrength", "Puissance du signal"),
    ("System.Devices.Aep.ContainerId", "Conteneur"),
    ("System.Devices.Aep.ProtocolId", "Protocole"),
    ("System.Devices.Aep.Category", "Catégorie"),
    ("System.Devices.Aep.Bluetooth.LastSeenTime", "Dernière détection"),
    ("System.Devices.Aep.Bluetooth.Le.Appearance", "Apparence BLE"),
    ("System.Devices.Aep.Bluetooth.Le.IsConnectable", "Connectable (BLE)"),
];

pub const WINDOWS_TICKS_PER_SECOND: i64 = 10_000_000;
pub const WINDOWS_EPOCH_OFFSET_SECONDS: i64 = 11_644_473_600;
pub const PROPERTY_LIST_SEPARATOR: &str = ", ";

pub const CLASSIC_SOURCE: &str = "Windows · Bluetooth classique";
pub const LOW_ENERGY_SOURCE: &str = "Windows · Bluetooth Low Energy";
pub const SECURE_CONNECTION_KEY: &str = "WasSecureConnectionUsedForPairing";
pub const SECURE_CONNECTION_LABEL: &str = "Appairage en Secure Connections";
pub const CLASSIC_UNAVAILABLE: &str = "Bluetooth classique indisponible";
pub const LOW_ENERGY_UNAVAILABLE: &str = "Bluetooth Low Energy indisponible";
pub const ASSOCIATION_UNAVAILABLE: &str = "Propriétés étendues indisponibles";
pub const SDP_FAILURE: &str = "Lecture SDP impossible";
pub const SDP_ATTRIBUTES_FAILURE: &str = "Attributs SDP illisibles";
pub const GATT_FAILURE: &str = "Lecture GATT impossible";
pub const NODES_FAILURE: &str = "Nœuds système illisibles";
pub const BLUETOOTH_ERROR_CODE: &str = "code d'erreur Bluetooth";
pub const GATT_STATUS_CODE: &str = "statut GATT";

pub const CHARACTERISTIC_PROPERTY_FLAGS: &[(GattCharacteristicProperties, CharacteristicProperty)] = &[
    (GattCharacteristicProperties::Broadcast, CharacteristicProperty::Broadcast),
    (GattCharacteristicProperties::Read, CharacteristicProperty::Read),
    (GattCharacteristicProperties::WriteWithoutResponse, CharacteristicProperty::WriteWithoutResponse),
    (GattCharacteristicProperties::Write, CharacteristicProperty::Write),
    (GattCharacteristicProperties::Notify, CharacteristicProperty::Notify),
    (GattCharacteristicProperties::Indicate, CharacteristicProperty::Indicate),
    (GattCharacteristicProperties::AuthenticatedSignedWrites, CharacteristicProperty::AuthenticatedSignedWrites),
    (GattCharacteristicProperties::ExtendedProperties, CharacteristicProperty::ExtendedProperties),
    (GattCharacteristicProperties::ReliableWrites, CharacteristicProperty::ReliableWrite),
    (GattCharacteristicProperties::WritableAuxiliaries, CharacteristicProperty::WritableAuxiliaries),
];

pub const WATCH_POLL_MILLISECONDS: u64 = 500;
pub const WATCHER_ABORTED: &str = "écoute des annonces Bluetooth interrompue par le système";
