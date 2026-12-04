#!/usr/bin/env bash
# Fail if an APK does not ship the embedded CRA bundle (android_asset → assets/web).
set -euo pipefail
apk="${1:?usage: verify-apk-web-assets.sh path/to.apk}"
if ! unzip -l "$apk" | grep -q 'assets/web/index.html'; then
  echo "MISSING assets/web/index.html in $apk"
  exit 1
fi
if ! unzip -l "$apk" | grep -q 'assets/web/static/js/main'; then
  echo "MISSING assets/web/static/js/main*.js in $apk"
  exit 1
fi
echo "OK: embedded web bundle present in $apk"