import fs from "fs-extra";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const buildDir = path.join(root, "build");
const target = path.join(root, "assets/web");

if (!fs.existsSync(buildDir)) {
  console.error("Run npm run build:web first (missing build/).");
  process.exit(1);
}

await fs.emptyDir(target);
await fs.copy(buildDir, target);
console.log("Copied web build to assets/web for Expo native bundle.");