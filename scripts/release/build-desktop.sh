#!/usr/bin/env bash
set -euo pipefail
shopt -s nullglob

source "$(dirname "$0")/assets.sh"

BUNDLE_DIR="target/release/bundle"

declare -A SOURCES=(
  ["$WINDOWS_SETUP_NAME"]="$BUNDLE_DIR/nsis/*-setup.exe"
  ["$WINDOWS_MSI_NAME"]="$BUNDLE_DIR/msi/*.msi"
  ["$LINUX_APPIMAGE_NAME"]="$BUNDLE_DIR/appimage/*.AppImage"
  ["$LINUX_DEB_NAME"]="$BUNDLE_DIR/deb/*.deb"
  ["$LINUX_RPM_NAME"]="$BUNDLE_DIR/rpm/*.rpm"
)

npx tauri build --config crates/bluetooth-app/tauri.release.conf.json

mkdir -p "$RELEASE_ASSETS_DIR"
for name in "${!SOURCES[@]}"; do
  files=( ${SOURCES[$name]} )
  if (( ${#files[@]} > 0 )); then
    cp "${files[0]}" "$RELEASE_ASSETS_DIR/$name"
    if [[ -f "${files[0]}.sig" ]]; then
      cp "${files[0]}.sig" "$RELEASE_ASSETS_DIR/$name.sig"
    fi
  fi
done
