const {
  withDangerousMod,
  withAppBuildGradle,
} = require("expo/config-plugins");
const fs = require("fs-extra");
const path = require("path");

const GRADLE_HOOK = `
// EAS builds CRA after prebuild; copy bundled web into APK at compile time.
tasks.register("copyBundledWebAssets", Copy) {
    from("$projectDir/../../assets/web")
    into("$projectDir/src/main/assets/web")
    duplicatesStrategy = DuplicatesStrategy.INCLUDE
}
preBuild.dependsOn(copyBundledWebAssets)
`;

function withBundledWeb(config) {
  const copyWeb = (projectRoot, platformSubdir) => {
    const src = path.join(projectRoot, "assets", "web");
    const dest = path.join(projectRoot, platformSubdir);
    if (!fs.existsSync(src)) {
      console.warn("[withBundledWeb] assets/web missing — run npm run build:native");
      return;
    }
    fs.ensureDirSync(dest);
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

  config = withAppBuildGradle(config, (cfg) => {
    if (!cfg.modResults.contents.includes("copyBundledWebAssets")) {
      cfg.modResults.contents += GRADLE_HOOK;
    }
    return cfg;
  });

  return config;
}

module.exports = withBundledWeb;