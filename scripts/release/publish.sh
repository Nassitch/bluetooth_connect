#!/usr/bin/env bash
set -euo pipefail
shopt -s nullglob

source "$(dirname "$0")/assets.sh"

TAG="$GITHUB_REF_NAME"
VERSION="${TAG#v}"
DOWNLOAD_URL="https://github.com/$GITHUB_REPOSITORY/releases/download/$TAG"
MANIFEST="$RELEASE_ASSETS_DIR/latest.json"

declare -A UPDATER_ASSETS=(
  [windows-x86_64]="$WINDOWS_SETUP_NAME"
  [linux-x86_64]="$LINUX_APPIMAGE_NAME"
  [android-aarch64]="$ANDROID_APK_NAME"
)

jq -n \
  --arg version "$VERSION" \
  --arg date "$(date -u +%Y-%m-%dT%H:%M:%SZ)" \
  '{ version: $version, pub_date: $date, platforms: {} }' > "$MANIFEST"

for platform in "${!UPDATER_ASSETS[@]}"; do
  name="${UPDATER_ASSETS[$platform]}"
  jq \
    --arg platform "$platform" \
    --arg signature "$(cat "$RELEASE_ASSETS_DIR/$name.sig")" \
    --arg url "$DOWNLOAD_URL/$name" \
    '.platforms[$platform] = { signature: $signature, url: $url }' \
    "$MANIFEST" > "$MANIFEST.next"
  mv "$MANIFEST.next" "$MANIFEST"
done

files=()
for file in "$RELEASE_ASSETS_DIR"/*; do
  [[ "$file" == *.sig ]] || files+=("$file")
done

if gh release view "$TAG" > /dev/null 2>&1; then
  gh release upload "$TAG" "${files[@]}" --clobber
  gh release edit "$TAG" --draft=false --prerelease=false
  gh release edit "$TAG" --latest
else
  gh release create "$TAG" "${files[@]}" --title "Bluetooth Connect $TAG" --generate-notes --latest
fi
