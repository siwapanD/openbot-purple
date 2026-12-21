import { defineMessages } from "../../message";

export const messages = defineMessages("startup", {
  "startup.failedTitle": "Friday couldn’t start",
  "startup.failedBody":
    "{message}\n\nYour local data was not reset or overwritten. See the troubleshooting guide for recovery steps.",
  "startup.damagedDataBody":
    "The Friday data on this computer is damaged, and Friday cannot open it. Your local data was not reset or overwritten.\n\nDo not delete the Friday data folder. Make a copy of it before you try again. If Friday does not open after several tries, it shows a recovery window. There you can export the diagnostics and send the file with your report.",
  "startup.archiveChangedTitle": "Friday files were changed",
  "startup.archiveChangedBody":
    "Another program changed the Friday file app.asar. Friday runs now, but it will not open after you quit it.\n\nTo repair Friday, install it again. Your local data stays.",
  "startup.archiveChangedDownload": "Download Friday",
  "startup.filesDamagedBody":
    "Some Friday files are damaged or missing.\n\nTo repair Friday, install it again. Your local data stays.",
  "startup.newerDataUpdatingTitle": "Updating Friday",
  "startup.newerDataUpdatingBody":
    "A newer version of Friday saved your data. Friday installs the latest version and then opens again.\n\nYour local data was not reset or overwritten.",
  "startup.newerDataTitle": "Install the latest Friday",
  "startup.newerDataBody":
    "A newer version of Friday saved your data, and this version ({version}) cannot open it. Install the latest version to open your data.\n\nYour local data was not reset or overwritten.",
  "startup.newerDataDownload": "Download Friday",
  "startup.newerDataGuide": "Open guide",
  "startup.newerDataQuit": "Quit",
  "startup.newerDataLoopTitle": "The latest Friday did not open",
  "startup.newerDataLoopBody":
    "A newer version of Friday saved your data, and this version ({version}) cannot open it. Friday {loopVersion} stopped before it opened several times in a row, so it is not installed again.\n\nInstall a version newer than {loopVersion} when one is available. To get help, open the guide.\n\nYour local data was not reset or overwritten.",
  "startup.newerDataReleases": "Show releases",
  "startup.windowBlockedTitle": "Friday couldn’t open its window",
  "startup.windowBlockedBody":
    "Security software on this computer probably stopped the Friday window. Install the latest version of Friday, then start it again. If Friday still does not open, add Friday.exe as a trusted application in your security software. Smart App Control in Windows Security has no setting for this.\n\nYour local data was not reset or overwritten.",
  "startup.windowBlockedUpdatingBody":
    "Security software on this computer probably stopped the Friday window. Friday installs the latest version and then opens again.\n\nYour local data was not reset or overwritten.",
  "startup.recoveryWindowTitle": "Friday recovery",
  "startup.recoveryTitle": "Friday did not open",
  "startup.recoveryBody": {
    one: "Friday {version} stopped before it opened, {count} time in a row. Your local data was not reset or overwritten.",
    other:
      "Friday {version} stopped before it opened, {count} times in a row. Your local data was not reset or overwritten.",
  },
  "startup.recoveryHint":
    "Try again, or install the last version that opened. To get help, export the diagnostics and send the file with your report.",
  "startup.recoveryHintLatest":
    "Friday found no earlier version that can open your data. Try again, or install the latest version. To get help, export the diagnostics and send the file with your report.",
  "startup.recoveryHintDamagedData":
    "The Friday data on this computer is damaged. Another version of Friday cannot open it. Do not delete the data folder: open it and make a copy. Then export the diagnostics and send the file with your report.",
  "startup.recoveryRetry": "Try again",
  "startup.recoveryPreviousVersion": "Download previous version",
  "startup.recoveryLatestVersion": "Download latest version",
  "startup.recoveryExportDiagnostics": "Export diagnostics",
  "startup.recoveryOpenDataFolder": "Open data folder",
  "startup.recoveryQuit": "Quit",
  "startup.recoveryDiagnosticsSaved": "The diagnostics file is saved.",
  "startup.recoveryActionFailed": "Friday could not do this action.",
  "startup.databaseCheckTitle": "Checking the database",
  "startup.databaseCheckBody":
    "Friday checks your data before it opens. With a large database, this can take a few minutes.",
});
