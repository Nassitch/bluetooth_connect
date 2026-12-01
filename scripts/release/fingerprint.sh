#!/usr/bin/env bash
set -euo pipefail

PLATFORM="$1"
VERSION="$2"

COMMON_INPUTS=(
  .github/actions/setup
  Cargo.toml
  Cargo.lock
  package.json
  package-lock.json
  client
  packages
  crates/bluetooth-core
  crates/bluetooth-app
  scripts/release/assets.sh
  scripts/release/fingerprint.sh
)

case "$PLATFORM" in
  android) PLATFORM_INPUTS=(crates/tauri-plugin-apk-installer scripts/release/build-android.sh) ;;
  linux | windows) PLATFORM_INPUTS=(scripts/release/build-desktop.sh) ;;
  *) echo "Plateforme inconnue : $PLATFORM" >&2; exit 1 ;;
esac

{
  echo "$PLATFORM $VERSION"
  git ls-files --stage -- "${COMMON_INPUTS[@]}" "${PLATFORM_INPUTS[@]}"
} | sha256sum | cut -d ' ' -f 1
