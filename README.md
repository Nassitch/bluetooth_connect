# Bluetooth Connect

Affiche les caractéristiques des appareils Bluetooth (batterie, classe, services, AirPods…) sur Windows, Linux et, à terme, Android.

| Dossier | Rôle |
| --- | --- |
| `crates/bluetooth-core` | Scan Bluetooth (BlueZ / WinRT) et base SQLite locale |
| `crates/bluetooth-app` | Application Tauri 2 |
| `crates/bluetooth-cli` | Programme en ligne de commande (à venir) |
| `crates/tauri-plugin-apk-installer` | Module Android qui ouvre l'installeur système pour les mises à jour |
| `client` | Interface Angular 22 |
| `packages/shared` | Schémas zod partagés, `@crepuscule/core`, `@crepuscule/ui` |

## Inspection approfondie

Le bouton « Inspecter » d'une carte ouvre `devices/:address`, qui interroge l'appareil sans cache :

- **SDP / RFCOMM** (Windows) : chaque service avec ses attributs bruts et décodés (nom, canal RFCOMM, profils et versions). Les UUID inconnus sont signalés « Non identifié » : c'est là qu'apparaissent les protocoles propriétaires (ex. iAP2 d'Apple) ;
- **GATT** : services, caractéristiques, propriétés (lecture, écriture, notification…) et valeurs lues (désactivable dans les réglages) ;
- **Propriétés système** : tout ce que Windows (nœuds PnP, point d'association) ou BlueZ remonte, dont la version produit DID ;
- **Personnalisation** : nom personnalisé et favori, stockés dans SQLite.

Sous Linux, BlueZ n'expose que les UUID des services : utiliser `sdptool browse <adresse>` pour les attributs SDP bruts.

## Installation (une seule fois)

```bash
npm run setup:linux   # Linux / WSL : bibliothèques système de Tauri (sudo)
npm run setup         # dépendances npm + compilation de @crepuscule/core
```

Sous Windows : installer [Rust](https://rustup.rs) et Node.js 24, puis `npm run setup`.

## Développement

| Commande | Effet |
| --- | --- |
| `npm run dev` | Lance l'application Tauri avec rechargement à chaud (Angular + Rust) |
| `npm run dev:client` | Lance uniquement l'interface sur http://localhost:4200 (sans accès Bluetooth) |
| `npm run check` | Vérifie la compilation du cœur Rust et du client Angular |
| `npm run check:app` | Vérifie la compilation de l'application Tauri |
| `npm run check:windows` | Vérifie depuis WSL que le code Bluetooth Windows compile |
| `npm run test:rust` | Tests Rust |
| `npm run test:client` | Tests Angular |

## Compilation

| Commande | Effet |
| --- | --- |
| `npm run build` | Application optimisée et installeurs dans `target/release/bundle/` |
| `npm run build:debug` | Version de débogage, plus rapide à compiler |

Chaque système compile sa propre version : lancer `npm run build` sous Windows pour obtenir le `.exe` / `.msi`.

## Mises à jour et publication

Chaque version correspond à un tag Git `vX.Y.Z`. Pousser un tag lance `.github/workflows/release.yml` :

1. **Compilation** : Linux (`.AppImage`, `.deb`, `.rpm`), Windows (`.exe`, `.msi`) et Android (`.apk` arm64) sont compilés en parallèle et indépendamment, avec signature des fichiers de mise à jour ;
2. **Publication** : une fois les trois plateformes prêtes, `scripts/release/publish.sh` génère `latest.json` et crée la Release. Aucune Release n'est créée si une plateforme échoue.

### Compilations mémorisées

Chaque plateforme calcule une empreinte (`scripts/release/fingerprint.sh`) à partir de la version et du contenu Git des fichiers dont elle dépend. Une compilation réussie est enregistrée dans le cache GitHub Actions sous cette empreinte : au run suivant du même tag, une plateforme dont l'empreinte n'a pas changé est restaurée en quelques secondes au lieu d'être recompilée.

| Plateforme | Fichiers pris en compte |
| --- | --- |
| Toutes | `client/`, `packages/`, `crates/bluetooth-core/`, `crates/bluetooth-app/`, `Cargo.toml`, `Cargo.lock`, `package.json`, `package-lock.json`, `.github/actions/setup/`, `scripts/release/assets.sh`, `scripts/release/fingerprint.sh` |
| Linux, Windows | `scripts/release/build-desktop.sh` |
| Android | `crates/tauri-plugin-apk-installer/`, `scripts/release/build-android.sh` |

Après un échec, corriger, fusionner sur `main`, puis repousser le même tag : seules les plateformes touchées par la correction sont recompilées.

```bash
git push --delete origin v0.1.0
git tag -d v0.1.0
git checkout main && git pull
git tag v0.1.0
git push origin v0.1.0
```

Pour forcer la recompilation de tout, incrémenter `BUILD_CACHE_PREFIX` dans le workflow (`release-build-v1` → `release-build-v2`). Le cache GitHub conserve une entrée 7 jours sans utilisation.

```bash
git tag v0.2.0
git push origin v0.2.0
```

Le numéro de version est lu dans le `package.json` racine (`tauri.conf.json` y renvoie) et le workflow le remplace par celui du tag.

Chaque fichier est aussi publié sous un nom fixe (`scripts/release/assets.sh`), par exemple `bluetooth-connect-windows-x64-setup.exe`. La page `docs/index.html` pointe vers `releases/latest/download/<nom fixe>` : elle s'ouvre directement depuis le disque, sans serveur, et propose toujours la dernière version publiée. Le dossier `docs/` peut aussi être publié tel quel avec GitHub Pages.

L'application lit `https://github.com/Nassitch/bluetooth_connect/releases/latest/download/latest.json` :

- au démarrage, dans la version compilée uniquement : si une version plus récente existe, l'écran d'attente s'affiche pendant le téléchargement et l'installation ;
- depuis **Réglages → Application → Rechercher des mises à jour**.

| Plateforme | Comportement |
| --- | --- |
| Windows | Installation automatique (NSIS, mode passif) puis redémarrage |
| Linux | Installation automatique de l'`.AppImage` puis redémarrage. Les paquets `.deb` / `.rpm` ne se mettent pas à jour seuls |
| Android | Téléchargement et vérification de l'APK, puis ouverture de l'installeur Android : l'utilisateur confirme, et autorise une première fois l'installation d'applications |

Chaque fichier est vérifié avec la clé publique de `tauri.conf.json`, y compris la version signée (`requireSignedVersion`).

### Configuration initiale (une seule fois)

```bash
npx tauri signer generate -w ~/.tauri/bluetooth-connect.key
sudo apt install -y openjdk-17-jdk-headless
mkdir -p ~/.android
keytool -genkeypair -v -keystore ~/.android/bluetooth-connect.jks -keyalg RSA -keysize 4096 -validity 10000 -alias bluetooth-connect
base64 -w0 ~/.android/bluetooth-connect.jks
```

Copier la clé publique (`~/.tauri/bluetooth-connect.key.pub`) dans `plugins.updater.pubkey` de `crates/bluetooth-app/tauri.conf.json`, puis créer ces secrets dans **GitHub → Settings → Secrets and variables → Actions** :

| Secret | Contenu |
| --- | --- |
| `TAURI_SIGNING_PRIVATE_KEY` | Contenu de `~/.tauri/bluetooth-connect.key` |
| `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` | Mot de passe choisi pour cette clé |
| `ANDROID_KEYSTORE_BASE64` | Résultat de `base64 -w0 ~/.android/bluetooth-connect.jks` |
| `ANDROID_KEYSTORE_PASSWORD` | Mot de passe du keystore |
| `ANDROID_KEY_ALIAS` | `bluetooth-connect` |
| `ANDROID_KEY_PASSWORD` | Mot de passe de la clé (identique au keystore par défaut) |

Sauvegarder ces deux clés hors du PC : sans elles, les applications déjà installées ne pourront plus accepter de mise à jour.

## Version Windows (compilée depuis WSL)

Aucun outil de développement n'est nécessaire sous Windows : l'application est compilée dans WSL puis lancée sous Windows (seul WebView2, intégré à Windows 11, est utilisé).

| Commande | Effet |
| --- | --- |
| `npm run setup:windows` | Une seule fois : installe dans WSL la compilation croisée (clang, lld, llvm, nsis, cargo-xwin) |
| `npm run dev:windows` | Compile l'application Windows, démarre Angular dans WSL et ouvre l'application sous Windows (rechargement à chaud de l'interface) |
| `npm run build:windows` | Compile l'installeur Windows et l'application portable |

Les fichiers Windows sont copiés dans `%USERPROFILE%\BluetoothConnect`. Après une modification du code Rust, relancer `npm run dev:windows`.

## Remarque WSL

WSL n'a pas accès au Bluetooth du PC : l'application s'ouvre mais le scan renvoie une erreur. Tester sous Windows ou sur un Linux natif.
