const { existsSync } = require("node:fs");
const { join } = require("node:path");

// Android notifications come through Firebase Cloud Messaging, which needs the Firebase file of the
// app. The file is optional, so the app builds before the Firebase project exists, and such a build
// gets no notifications on Android. The file has public identifiers only; the account service has the
// key that sends.
const GOOGLE_SERVICES_FILE = "./google-services.json";

const MAVERICK_TEAM_ID = "3MRGQS4FH3";

/** @param {import('expo/config').ExpoConfig} config */
function maverickIosConfig(config) {
  const renamed = JSON.parse(JSON.stringify(config).replaceAll("run.openbot.mobile", "run.friday.mobile"));
  return {
    ...renamed,
    icon: "./assets/icons/maverick.png",
    ios: {
      ...renamed.ios,
      appleTeamId: MAVERICK_TEAM_ID,
      associatedDomains: [],
      icon: "./assets/icons/maverick.png",
      infoPlist: {
        ...renamed.ios.infoPlist,
        BGTaskSchedulerPermittedIdentifiers: config.ios?.infoPlist?.BGTaskSchedulerPermittedIdentifiers,
      },
    },
    plugins: renamed.plugins.filter(
      (/** @type {unknown} */ plugin) =>
        plugin !== "./plugins/with-watch-targets" && plugin !== "./plugins/with-app-icons",
    ),
    updates: { ...renamed.updates, enabled: false },
  };
}

/** @param {{ config: import('expo/config').ExpoConfig }} context */
module.exports = ({ config }) => {
  if (process.env.MAVERICK_REMASTER_IOS === "1") return maverickIosConfig(config);
  if (process.env.MAVERICK_REMASTER_APK === "1") {
    return {
      ...config,
      name: "Maverick",
      icon: "./assets/icons/maverick.png",
      android: {
        ...config.android,
        package: "run.friday.remaster",
        versionCode: 5,
        googleServicesFile: undefined,
        icon: "./assets/icons/maverick.png",
        adaptiveIcon: {
          foregroundImage: "./assets/icons/maverick-adaptive.png",
          monochromeImage: "./assets/icons/maverick-monochrome.png",
          backgroundColor: "#0A1530",
        },
      },
      updates: { ...config.updates, enabled: false },
    };
  }
  return existsSync(join(__dirname, GOOGLE_SERVICES_FILE))
    ? { ...config, android: { ...config.android, googleServicesFile: GOOGLE_SERVICES_FILE } }
    : config;
};
