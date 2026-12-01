#!/usr/bin/env bash
set -euo pipefail

source "$(dirname "$0")/assets.sh"

TAG="$GITHUB_REF_NAME"
VERSION="${TAG#v}"
PLATFORM="android-aarch64"
APK_NAME="$ANDROID_APK_NAME"
OUTPUT_DIR="target/android-release"
KEYSTORE="$OUTPUT_DIR/release.jks"
APK_ROOT="crates/bluetooth-app/gen/android/app/build/outputs/apk"

mkdir -p "$OUTPUT_DIR"
UNSIGNED_APK="$(find "$APK_ROOT" -name '*-release-unsigned.apk' | head -n 1)"
BUILD_TOOLS="$(ls -d "$ANDROID_HOME"/build-tools/* | sort -V | tail -n 1)"

echo "$ANDROID_KEYSTORE_BASE64" | base64 --decode > "$KEYSTORE"
"$BUILD_TOOLS/zipalign" -f -p 4 "$UNSIGNED_APK" "$OUTPUT_DIR/aligned.apk"
"$BUILD_TOOLS/apksigner" sign \
  --ks "$KEYSTORE" \
  --ks-key-alias "$ANDROID_KEY_ALIAS" \
  --ks-pass env:ANDROID_KEYSTORE_PASSWORD \
  --key-pass env:ANDROID_KEY_PASSWORD \
  --out "$OUTPUT_DIR/$APK_NAME" \
  "$OUTPUT_DIR/aligned.apk"
rm -f "$KEYSTORE"

npm run tauri -- signer sign --app-version "$VERSION" "$OUTPUT_DIR/$APK_NAME"

gh release download "$TAG" --pattern latest.json --dir "$OUTPUT_DIR" --clobber
jq \
  --arg platform "$PLATFORM" \
  --arg signature "$(cat "$OUTPUT_DIR/$APK_NAME.sig")" \
  --arg url "https://github.com/$GITHUB_REPOSITORY/releases/download/$TAG/$APK_NAME" \
  '.platforms[$platform] = { signature: $signature, url: $url }' \
  "$OUTPUT_DIR/latest.json" > "$OUTPUT_DIR/latest.next.json"
mv "$OUTPUT_DIR/latest.next.json" "$OUTPUT_DIR/latest.json"

gh release upload "$TAG" "$OUTPUT_DIR/$APK_NAME" "$OUTPUT_DIR/latest.json" --clobber
