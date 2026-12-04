#!/usr/bin/env bash
# Fail if an APK does not ship the embedded CRA bundle (android_asset → assets/web).
set -euo pipefail
apk="${1:?usage: verify-apk-web-assets.sh path/to.apk}"
entries="$(unzip -Z1 "$apk")"
if ! grep -qxF 'assets/web/index.html' <<<"$entries"; then
  echo "MISSING assets/web/index.html in $apk"
  exit 1
fi
if ! grep -qE '^assets/web/static/js/main.*\.js$' <<<"$entries"; then
  echo "MISSING assets/web/static/js/main*.js in $apk"
  exit 1
fi
echo "OK: embedded web bundle present in $apk"