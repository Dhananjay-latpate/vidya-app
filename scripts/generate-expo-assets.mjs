import fs from "fs";
import path from "path";
import sharp from "sharp";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const source = path.join(
  root,
  "assets/branding/eklavya-logo-source.jpg",
);
const outDir = path.join(root, "assets/expo");

if (!fs.existsSync(source)) {
  console.error("Missing source logo at", source);
  process.exit(1);
}

fs.mkdirSync(outDir, { recursive: true });

const sizes = {
  "icon.png": 1024,
  "adaptive-icon.png": 1024,
  "splash.png": 1284,
};

for (const [name, size] of Object.entries(sizes)) {
  await sharp(source)
    .resize(size, size, { fit: "contain", background: { r: 255, g: 255, b: 255, alpha: 1 } })
    .png()
    .toFile(path.join(outDir, name));
}

// CRA / PWA icons
const publicIcons = [
  ["public/logo192.png", 192],
  ["public/logo512.png", 512],
  ["public/favicon.ico", 48],
];

for (const [rel, size] of publicIcons) {
  const dest = path.join(root, rel);
  if (rel.endsWith(".ico")) {
    await sharp(source).resize(size, size).png().toFile(dest.replace(".ico", ".png"));
    await sharp(source).resize(size, size).toFile(dest);
  } else {
    await sharp(source).resize(size, size, { fit: "contain", background: { r: 255, g: 255, b: 255, alpha: 1 } }).png().toFile(dest);
  }
}

console.log("Generated Expo and web icons from Eklavya logo.");