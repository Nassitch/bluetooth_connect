# Bluetooth Connect

Affiche les caractéristiques des appareils Bluetooth (batterie, classe, services, AirPods…) sur Windows, Linux et, à terme, Android.

| Dossier | Rôle |
| --- | --- |
| `crates/bluetooth-core` | Scan Bluetooth (BlueZ / WinRT) et base SQLite locale |
| `crates/bluetooth-app` | Application Tauri 2 |
| `crates/bluetooth-cli` | Programme en ligne de commande (à venir) |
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
