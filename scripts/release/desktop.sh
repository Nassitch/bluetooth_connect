#!/usr/bin/env bash
set -euo pipefail
shopt -s nullglob

source "$(dirname "$0")/assets.sh"

BUNDLE_DIR="target/release/bundle"
OUTPUT_DIR="target/desktop-release"

declare -A SOURCES=(
  ["$WINDOWS_SETUP_NAME"]="$BUNDLE_DIR/nsis/*-setup.exe"
  ["$WINDOWS_MSI_NAME"]="$BUNDLE_DIR/msi/*.msi"
  ["$LINUX_APPIMAGE_NAME"]="$BUNDLE_DIR/appimage/*.AppImage"
  ["$LINUX_DEB_NAME"]="$BUNDLE_DIR/deb/*.deb"
  ["$LINUX_RPM_NAME"]="$BUNDLE_DIR/rpm/*.rpm"
)

mkdir -p "$OUTPUT_DIR"
for name in "${!SOURCES[@]}"; do
  files=( ${SOURCES[$name]} )
  if (( ${#files[@]} > 0 )); then
    cp "${files[0]}" "$OUTPUT_DIR/$name"
  fi
done

gh release upload "$GITHUB_REF_NAME" "$OUTPUT_DIR"/* --clobber
