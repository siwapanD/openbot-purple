const { existsSync } = require("node:fs");
const { join } = require("node:path");

// Android notifications come through Firebase Cloud Messaging, which needs the Firebase file of the
// app. The file is optional, so the app builds before the Firebase project exists, and such a build
// gets no notifications on Android. The file has public identifiers only; the account service has the
// key that sends.
const GOOGLE_SERVICES_FILE = "./google-services.json";

/** @param {{ config: import('expo/config').ExpoConfig }} context */
module.exports = ({ config }) => {
  if (process.env.FRIDAY_REMASTER_APK === "1") {
    return {
      ...config,
      name: "Friday",
      icon: "./assets/icons/friday.png",
      android: {
        ...config.android,
        package: "run.friday.remaster",
        versionCode: 3,
        googleServicesFile: undefined,
        icon: "./assets/icons/friday.png",
        adaptiveIcon: {
          foregroundImage: "./assets/icons/friday-adaptive.png",
          monochromeImage: "./assets/icons/friday-monochrome.png",
          backgroundColor: "#601529",
        },
      },
      updates: { ...config.updates, enabled: false },
    };
  }
  return existsSync(join(__dirname, GOOGLE_SERVICES_FILE))
    ? { ...config, android: { ...config.android, googleServicesFile: GOOGLE_SERVICES_FILE } }
    : config;
};
