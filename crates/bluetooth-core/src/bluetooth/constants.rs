pub const MAJOR_CLASS_SHIFT: u32 = 8;
pub const MAJOR_CLASS_MASK: u32 = 0x1F;
pub const MINOR_CLASS_SHIFT: u32 = 2;
pub const MINOR_CLASS_MASK: u32 = 0x3F;
pub const AUDIO_VIDEO_MAJOR_CLASS: u8 = 0x04;

pub const MAJOR_CLASSES: &[(u8, &str)] = &[
    (0x00, "Divers"),
    (0x01, "Ordinateur"),
    (0x02, "Téléphone"),
    (0x03, "Point d'accès réseau"),
    (0x04, "Audio/Vidéo"),
    (0x05, "Périphérique"),
    (0x06, "Imagerie"),
    (0x07, "Objet connecté portable"),
    (0x08, "Jouet"),
    (0x09, "Santé"),
    (0x1F, "Non catégorisé"),
];

pub const AUDIO_VIDEO_MINOR_CLASSES: &[(u8, &str)] = &[
    (0x01, "Casque-micro"),
    (0x02, "Kit mains libres"),
    (0x04, "Microphone"),
    (0x05, "Haut-parleur"),
    (0x06, "Casque audio"),
    (0x07, "Audio portable"),
    (0x08, "Autoradio"),
    (0x09, "Décodeur"),
    (0x0A, "Chaîne HiFi"),
    (0x0B, "Magnétoscope"),
    (0x0C, "Caméra vidéo"),
    (0x0D, "Caméscope"),
    (0x0E, "Moniteur vidéo"),
    (0x0F, "Écran avec haut-parleurs"),
    (0x10, "Visioconférence"),
    (0x12, "Jouet / jeu"),
];

pub const SERVICE_CLASS_BITS: &[(u32, &str)] = &[
    (13, "Découverte limitée"),
    (16, "Positionnement"),
    (17, "Réseau"),
    (18, "Rendu"),
    (19, "Capture"),
    (20, "Transfert d'objets"),
    (21, "Audio"),
    (22, "Téléphonie"),
    (23, "Information"),
];

pub const BLUETOOTH_BASE_UUID: u128 = 0x0000_0000_0000_1000_8000_0080_5F9B_34FB;
pub const BLUETOOTH_BASE_UUID_MASK: u128 = 0x0000_0000_FFFF_FFFF_FFFF_FFFF_FFFF_FFFF;
pub const SHORT_UUID_SHIFT: u32 = 96;

pub const KNOWN_SERVICES: &[(u16, &str)] = &[
    (0x1101, "Port série (SPP)"),
    (0x1102, "Accès LAN"),
    (0x1103, "Réseau commuté (DUN)"),
    (0x1105, "Échange d'objets (OPP)"),
    (0x1106, "Transfert de fichiers (FTP)"),
    (0x1108, "Casque (HSP)"),
    (0x110A, "Source audio (A2DP)"),
    (0x110B, "Récepteur audio (A2DP)"),
    (0x110C, "Télécommande cible (AVRCP)"),
    (0x110D, "Distribution audio avancée (A2DP)"),
    (0x110E, "Télécommande (AVRCP)"),
    (0x110F, "Contrôleur de télécommande (AVRCP)"),
    (0x1112, "Passerelle casque (HSP AG)"),
    (0x1115, "Utilisateur réseau personnel (PANU)"),
    (0x1116, "Point d'accès réseau (NAP)"),
    (0x111E, "Mains libres (HFP)"),
    (0x111F, "Passerelle mains libres (HFP AG)"),
    (0x1124, "Interface homme-machine (HID)"),
    (0x112D, "Accès SIM (SAP)"),
    (0x112E, "Client répertoire (PBAP PCE)"),
    (0x112F, "Accès au répertoire (PBAP)"),
    (0x1130, "Serveur répertoire (PBAP PSE)"),
    (0x1131, "Casque (HSP HS)"),
    (0x1132, "Accès aux messages (MAP)"),
    (0x1133, "Notification de messages (MNS)"),
    (0x1134, "Serveur de messages (MAS)"),
    (0x1200, "Informations PnP (DID)"),
    (0x1203, "Audio générique"),
    (0x1204, "Téléphonie générique"),
    (0x1800, "Accès générique (GAP)"),
    (0x1801, "Attributs génériques (GATT)"),
    (0x1802, "Alerte immédiate"),
    (0x1803, "Perte de lien"),
    (0x1804, "Puissance d'émission"),
    (0x1805, "Heure courante"),
    (0x180A, "Informations de l'appareil"),
    (0x180D, "Fréquence cardiaque"),
    (0x180F, "Batterie"),
    (0x1812, "HID sur GATT"),
    (0x1844, "Contrôle du volume (VCS)"),
    (0x184E, "Flux audio (ASCS)"),
    (0x1850, "Capacités audio publiées (PACS)"),
];

pub const KNOWN_PROTOCOLS: &[(u16, &str)] = &[
    (0x0001, "SDP"),
    (0x0003, "RFCOMM"),
    (0x0008, "OBEX"),
    (0x000F, "BNEP"),
    (0x0011, "HIDP"),
    (0x0017, "AVCTP"),
    (0x0019, "AVDTP"),
    (0x0100, "L2CAP"),
];

pub const KNOWN_CHARACTERISTICS: &[(u16, &str)] = &[
    (0x2A00, "Nom de l'appareil"),
    (0x2A01, "Apparence"),
    (0x2A04, "Paramètres de connexion préférés"),
    (0x2A05, "Service modifié"),
    (0x2A07, "Puissance d'émission"),
    (0x2A19, "Niveau de batterie"),
    (0x2A23, "Identifiant système"),
    (0x2A24, "Numéro de modèle"),
    (0x2A25, "Numéro de série"),
    (0x2A26, "Révision du firmware"),
    (0x2A27, "Révision matérielle"),
    (0x2A28, "Révision logicielle"),
    (0x2A29, "Fabricant"),
    (0x2A50, "Identifiant PnP"),
    (0x2AA6, "Résolution d'adresse centrale"),
    (0x2B29, "Fonctionnalités client"),
    (0x2B2A, "Empreinte de la base"),
    (0x2B3A, "Fonctionnalités serveur"),
];

pub const TEXT_CHARACTERISTICS: &[u16] = &[0x2A00, 0x2A24, 0x2A25, 0x2A26, 0x2A27, 0x2A28, 0x2A29];
pub const APPEARANCE_CHARACTERISTIC: u16 = 0x2A01;
pub const TX_POWER_CHARACTERISTIC: u16 = 0x2A07;
pub const BATTERY_LEVEL_CHARACTERISTIC: u16 = 0x2A19;
pub const PNP_ID_CHARACTERISTIC: u16 = 0x2A50;

pub const PNP_SOURCE_INDEX: usize = 0;
pub const PNP_VENDOR_OFFSET: usize = 1;
pub const PNP_PRODUCT_OFFSET: usize = 3;
pub const PNP_VERSION_OFFSET: usize = 5;

pub const PERCENT_SUFFIX: &str = " %";
pub const DECIBEL_MILLIWATT_SUFFIX: &str = " dBm";

pub const VERSION_MAJOR_SHIFT: u32 = 8;
pub const VERSION_MINOR_SHIFT: u32 = 4;
pub const VERSION_NIBBLE_MASK: u16 = 0x0F;
pub const PROFILE_VERSION_MINOR_MASK: u16 = 0xFF;

pub const SDP_TYPE_SHIFT: u32 = 3;
pub const SDP_SIZE_MASK: u8 = 0x07;
pub const SDP_NIL: u8 = 0;
pub const SDP_UNSIGNED: u8 = 1;
pub const SDP_SIGNED: u8 = 2;
pub const SDP_UUID: u8 = 3;
pub const SDP_TEXT: u8 = 4;
pub const SDP_BOOLEAN: u8 = 5;
pub const SDP_SEQUENCE: u8 = 6;
pub const SDP_ALTERNATIVE: u8 = 7;
pub const SDP_URL: u8 = 8;
pub const SDP_FIXED_SIZES: [usize; 5] = [1, 2, 4, 8, 16];
pub const SDP_LENGTH_PREFIXES: &[(u8, usize)] = &[(5, 1), (6, 2), (7, 4)];
pub const SDP_SHORT_UUID_SIZES: [usize; 2] = [2, 4];
pub const SDP_LIST_SEPARATOR: &str = ", ";
pub const SDP_ALTERNATIVE_SEPARATOR: &str = " | ";
pub const SDP_NIL_LABEL: &str = "nil";

pub const RFCOMM_PROTOCOL: u16 = 0x0003;
pub const ATTRIBUTE_PROTOCOL_DESCRIPTORS: u16 = 0x0004;
pub const ATTRIBUTE_PROFILE_DESCRIPTORS: u16 = 0x0009;
pub const ATTRIBUTE_SERVICE_NAME: u16 = 0x0100;

pub const SDP_ATTRIBUTE_NAMES: &[(u16, &str)] = &[
    (0x0000, "Handle de l'enregistrement"),
    (0x0001, "Classes de service"),
    (0x0002, "État de l'enregistrement"),
    (0x0003, "Identifiant du service"),
    (0x0004, "Protocoles"),
    (0x0005, "Groupe de navigation"),
    (0x0006, "Langues"),
    (0x0007, "Durée de validité"),
    (0x0008, "Disponibilité"),
    (0x0009, "Profils"),
    (0x000A, "URL de documentation"),
    (0x000B, "URL du client"),
    (0x000C, "URL de l'icône"),
    (0x000D, "Protocoles additionnels"),
    (0x0100, "Nom du service"),
    (0x0101, "Description du service"),
    (0x0102, "Fournisseur"),
    (0x0311, "Fonctionnalités prises en charge"),
];

pub const KNOWN_CUSTOM_SERVICES: &[(u128, &str)] = &[
    (0x74EC_2172_0BAD_4D01_8F77_997B_2BE0_722A, "Service propriétaire Apple"),
    (0x0000_0000_DECA_FADE_DECA_DEAF_DECA_CAFF, "Protocole accessoire Apple (iAP2)"),
    (0x7905_F431_B5CE_4E99_A40F_4B1E_122D_00D0, "Notifications Apple (ANCS)"),
    (0x89D3_502B_0F36_433A_8EF4_C502_AD55_F8DC, "Contrôle média Apple (AMS)"),
];

pub const VENDOR_SOURCE_BLUETOOTH_SIG: u16 = 0x0001;
pub const VENDOR_SOURCE_USB: u16 = 0x0002;
pub const APPLE_BLUETOOTH_VENDOR_ID: u16 = 0x004C;
pub const APPLE_USB_VENDOR_ID: u16 = 0x05AC;
pub const APPLE_VENDOR_NAME: &str = "Apple";
