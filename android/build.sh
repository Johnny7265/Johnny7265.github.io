#!/usr/bin/env bash
# Builds the Tend Android app (Capacitor shell around ../selfcare) and writes a signed APK.
# Env: BUILD_NUMBER (versionCode), TEND_KEYSTORE_PASSWORD (signs with android/tend-release.p12),
#      ANDROID_HOME (Android SDK), OUT (output apk path, default ./tend.apk)
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
BUILD_NUMBER="${BUILD_NUMBER:-1}"
OUT="${OUT:-$ROOT/tend.apk}"
W="$ROOT/.apk-build"
rm -rf "$W" && mkdir -p "$W" && cd "$W"

printf "{\"name\":\"tend-android\",\"private\":true}\n" > package.json
npm install --no-audit --no-fund --silent \
  @capacitor/core@7 @capacitor/cli@7 @capacitor/android@7 \
  @capacitor/local-notifications@7 @capacitor/filesystem@7 @capacitor/share@7

cp -r "$ROOT/selfcare" www
rm -f www/sw.js
printf '{"build": %s}\n' "$BUILD_NUMBER" > www/build.json

cat > capacitor.config.json <<JSON
{
  "appId": "io.github.johnny7265.tend",
  "appName": "Tend",
  "webDir": "www",
  "android": { "backgroundColor": "#f5f2ec", "adjustMarginsForEdgeToEdge": "auto" },
  "plugins": { "LocalNotifications": { "smallIcon": "ic_stat_tend", "iconColor": "#5f8f80" } }
}
JSON

npx cap add android >/dev/null
npx cap sync android >/dev/null

RES=android/app/src/main/res
rm -rf "$RES"/mipmap-anydpi-v26
for d in "$RES"/mipmap-*; do
  cp "$ROOT/selfcare/icon-192.png" "$d/ic_launcher.png"
  cp "$ROOT/selfcare/icon-192.png" "$d/ic_launcher_round.png"
  rm -f "$d/ic_launcher_foreground.png"
done
mkdir -p "$RES/drawable" && cp "$ROOT/android/ic_stat_tend.xml" "$RES/drawable/"

sed -i -E "s/versionCode [0-9]+/versionCode $BUILD_NUMBER/; s/versionName \"[^\"]+\"/versionName \"2.$BUILD_NUMBER\"/" android/app/build.gradle

(cd android && ./gradlew assembleRelease --no-daemon -q)

UNSIGNED=android/app/build/outputs/apk/release/app-release-unsigned.apk
BT="$(ls -d "$ANDROID_HOME"/build-tools/* | sort -V | tail -1)"
"$BT/zipalign" -f -p 4 "$UNSIGNED" aligned.apk
if [ -n "${TEND_KEYSTORE_PASSWORD:-}" ]; then
  KS="$ROOT/android/tend-release.p12"; PASS="$TEND_KEYSTORE_PASSWORD"
else
  echo "::warning::TEND_KEYSTORE_PASSWORD not set: signing with a throwaway key (not installable as an update)"
  KS="$W/throwaway.p12"; PASS=throwaway
  keytool -genkeypair -storetype PKCS12 -keystore "$KS" -alias tend -keyalg RSA -keysize 2048 -validity 365 \
    -storepass "$PASS" -keypass "$PASS" -dname "CN=Throwaway" >/dev/null 2>&1
fi
TEND_KS_PASS="$PASS" "$BT/apksigner" sign --ks "$KS" --ks-key-alias tend \
  --ks-pass env:TEND_KS_PASS --key-pass env:TEND_KS_PASS --out "$OUT" aligned.apk
"$BT/apksigner" verify "$OUT"
echo "Built $OUT (build $BUILD_NUMBER)"
