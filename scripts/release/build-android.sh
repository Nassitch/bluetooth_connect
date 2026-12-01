#!/usr/bin/env bash
set -euo pipefail

source "$(dirname "$0")/assets.sh"

VERSION="${GITHUB_REF_NAME#v}"
WORK_DIR="target/android-release"
KEYSTORE="$WORK_DIR/release.jks"
APK_ROOT="crates/bluetooth-app/gen/android/app/build/outputs/apk"

npx tauri android init --ci
npx tauri android build --apk --target aarch64 --ci

mkdir -p "$WORK_DIR" "$RELEASE_ASSETS_DIR"
UNSIGNED_APK="$(find "$APK_ROOT" -name '*-release-unsigned.apk' | head -n 1)"
BUILD_TOOLS="$(ls -d "$ANDROID_HOME"/build-tools/* | sort -V | tail -n 1)"

echo "$ANDROID_KEYSTORE_BASE64" | base64 --decode > "$KEYSTORE"
"$BUILD_TOOLS/zipalign" -f -p 4 "$UNSIGNED_APK" "$WORK_DIR/aligned.apk"
"$BUILD_TOOLS/apksigner" sign \
  --ks "$KEYSTORE" \
  --ks-key-alias "$ANDROID_KEY_ALIAS" \
  --ks-pass env:ANDROID_KEYSTORE_PASSWORD \
  --key-pass env:ANDROID_KEY_PASSWORD \
  --out "$RELEASE_ASSETS_DIR/$ANDROID_APK_NAME" \
  "$WORK_DIR/aligned.apk"
rm -f "$KEYSTORE"

npx tauri signer sign --app-version "$VERSION" "$RELEASE_ASSETS_DIR/$ANDROID_APK_NAME"
