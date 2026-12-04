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

const targets = [
  path.join(root, "android", "app", "src", "main", "assets", "web"),
  path.join(root, "ios", "web"),
];

let copied = 0;
for (const dest of targets) {
  const parent = path.dirname(dest);
  if (!fs.existsSync(parent)) {
    continue;
  }
  fs.emptyDirSync(dest);
  fs.copySync(src, dest, { overwrite: true });
  console.log(`[sync-native-web-assets] Copied to ${path.relative(root, dest)}`);
  copied += 1;
}

if (copied === 0) {
  console.warn(
    "[sync-native-web-assets] No android/ios folders yet — run after expo prebuild on EAS",
  );
  process.exit(1);
}