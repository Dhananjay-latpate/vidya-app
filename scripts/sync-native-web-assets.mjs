/**
 * Copy assets/web into generated native projects (EAS runs prebuild before
 * eas-build-post-install, so the config plugin often cannot see assets/web yet).
 */
import fs from "fs-extra";
import path from "path";
import { fileURLToPath } from "url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = path.join(root, "assets", "web");

if (!fs.existsSync(src)) {
  console.error("[sync-native-web-assets] assets/web missing — run npm run build:native");
  process.exit(1);
}

let copied = 0;

const androidApp = path.join(root, "android", "app");
if (fs.existsSync(androidApp)) {
  const dest = path.join(androidApp, "src", "main", "assets", "web");
  fs.ensureDirSync(dest);
  fs.emptyDirSync(dest);
  fs.copySync(src, dest, { overwrite: true });
  console.log(`[sync-native-web-assets] Copied to ${path.relative(root, dest)}`);
  copied += 1;
}

const iosRoot = path.join(root, "ios");
if (fs.existsSync(iosRoot)) {
  const dest = path.join(iosRoot, "web");
  fs.ensureDirSync(dest);
  fs.emptyDirSync(dest);
  fs.copySync(src, dest, { overwrite: true });
  console.log(`[sync-native-web-assets] Copied to ${path.relative(root, dest)}`);
  copied += 1;
}

if (copied === 0) {
  console.error(
    "[sync-native-web-assets] android/app and ios/ not found — run after expo prebuild",
  );
  process.exit(1);
}