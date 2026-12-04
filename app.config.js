const DEFAULT_SERVER_URL =
  process.env.EXPO_PUBLIC_DEFAULT_SERVER_URL ||
  process.env.REACT_APP_DEFAULT_SERVER_URL ||
  "https://vidya-production-93473c3d.up.railway.app";

module.exports = {
  expo: {
    owner: "resillix",
    name: "Eklavya Foundation",
    slug: "eklavya-foundation",
    version: "1.1.1",
    orientation: "default",
    icon: "./assets/expo/icon.png",
    userInterfaceStyle: "dark",
    splash: {
      image: "./assets/expo/splash.png",
      resizeMode: "contain",
      backgroundColor: "#ffffff",
    },
    assetBundlePatterns: ["assets/web/**"],
    ios: {
      supportsTablet: true,
      bundleIdentifier: "media.vidya.app",
      infoPlist: {
        CFBundleDisplayName: "Eklavya Foundation",
      },
    },
    android: {
      package: "media.vidya.app",
      adaptiveIcon: {
        foregroundImage: "./assets/expo/adaptive-icon.png",
        backgroundColor: "#F8E4C4",
      },
    },
    extra: {
      defaultServerUrl: DEFAULT_SERVER_URL,
      eas: {
        projectId: "03d5ea6a-c65e-4ed3-88b2-abc0cdb60b8d",
      },
    },
    plugins: ["expo-asset", "./plugins/withBundledWeb.cjs"],
  },
};