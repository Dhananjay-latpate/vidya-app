const { withDangerousMod } = require("@expo/config-plugins");
const fs = require("fs-extra");
const path = require("path");

/**
 * Copies assets/web into native projects so WebView can load file:// index.html.
 */
function withBundledWeb(config) {
  const copyWeb = (projectRoot, platformSubdir) => {
    const src = path.join(projectRoot, "assets", "web");
    const dest = path.join(projectRoot, platformSubdir);
    if (!fs.existsSync(src)) {
      console.warn("[withBundledWeb] assets/web missing — run npm run build:native");
      return;
    }
    fs.copySync(src, dest, { overwrite: true });
  };

  config = withDangerousMod(config, [
    "android",
    async (cfg) => {
      const root = cfg.modRequest.projectRoot;
      copyWeb(root, path.join("android", "app", "src", "main", "assets", "web"));
      return cfg;
    },
  ]);

  config = withDangerousMod(config, [
    "ios",
    async (cfg) => {
      const root = cfg.modRequest.projectRoot;
      copyWeb(root, path.join("ios", "web"));
      return cfg;
    },
  ]);

  return config;
}

module.exports = withBundledWeb;