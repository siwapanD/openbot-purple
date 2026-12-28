import { defineMessages } from "../../message";

export const messages = defineMessages("startup", {
  "startup.failedTitle": "Maverick couldn’t start",
  "startup.failedBody":
    "{message}\n\nYour local data was not reset or overwritten. See the troubleshooting guide for recovery steps.",
  "startup.damagedDataBody":
    "The Maverick data on this computer is damaged, and Maverick cannot open it. Your local data was not reset or overwritten.\n\nDo not delete the Maverick data folder. Make a copy of it before you try again. If Maverick does not open after several tries, it shows a recovery window. There you can export the diagnostics and send the file with your report.",
  "startup.archiveChangedTitle": "Maverick files were changed",
  "startup.archiveChangedBody":
    "Another program changed the Maverick file app.asar. Maverick runs now, but it will not open after you quit it.\n\nTo repair Maverick, install it again. Your local data stays.",
  "startup.archiveChangedDownload": "Download Maverick",
  "startup.filesDamagedBody":
    "Some Maverick files are damaged or missing.\n\nTo repair Maverick, install it again. Your local data stays.",
  "startup.newerDataUpdatingTitle": "Updating Maverick",
  "startup.newerDataUpdatingBody":
    "A newer version of Maverick saved your data. Maverick installs the latest version and then opens again.\n\nYour local data was not reset or overwritten.",
  "startup.newerDataTitle": "Install the latest Maverick",
  "startup.newerDataBody":
    "A newer version of Maverick saved your data, and this version ({version}) cannot open it. Install the latest version to open your data.\n\nYour local data was not reset or overwritten.",
  "startup.newerDataDownload": "Download Maverick",
  "startup.newerDataGuide": "Open guide",
  "startup.newerDataQuit": "Quit",
  "startup.newerDataLoopTitle": "The latest Maverick did not open",
  "startup.newerDataLoopBody":
    "A newer version of Maverick saved your data, and this version ({version}) cannot open it. Maverick {loopVersion} stopped before it opened several times in a row, so it is not installed again.\n\nInstall a version newer than {loopVersion} when one is available. To get help, open the guide.\n\nYour local data was not reset or overwritten.",
  "startup.newerDataReleases": "Show releases",
  "startup.windowBlockedTitle": "Maverick couldn’t open its window",
  "startup.windowBlockedBody":
    "Security software on this computer probably stopped the Maverick window. Install the latest version of Maverick, then start it again. If Maverick still does not open, add Maverick.exe as a trusted application in your security software. Smart App Control in Windows Security has no setting for this.\n\nYour local data was not reset or overwritten.",
  "startup.windowBlockedUpdatingBody":
    "Security software on this computer probably stopped the Maverick window. Maverick installs the latest version and then opens again.\n\nYour local data was not reset or overwritten.",
  "startup.recoveryWindowTitle": "Maverick recovery",
  "startup.recoveryTitle": "Maverick did not open",
  "startup.recoveryBody": {
    one: "Maverick {version} stopped before it opened, {count} time in a row. Your local data was not reset or overwritten.",
    other:
      "Maverick {version} stopped before it opened, {count} times in a row. Your local data was not reset or overwritten.",
  },
  "startup.recoveryHint":
    "Try again, or install the last version that opened. To get help, export the diagnostics and send the file with your report.",
  "startup.recoveryHintLatest":
    "Maverick found no earlier version that can open your data. Try again, or install the latest version. To get help, export the diagnostics and send the file with your report.",
  "startup.recoveryHintDamagedData":
    "The Maverick data on this computer is damaged. Another version of Maverick cannot open it. Do not delete the data folder: open it and make a copy. Then export the diagnostics and send the file with your report.",
  "startup.recoveryRetry": "Try again",
  "startup.recoveryPreviousVersion": "Download previous version",
  "startup.recoveryLatestVersion": "Download latest version",
  "startup.recoveryExportDiagnostics": "Export diagnostics",
  "startup.recoveryOpenDataFolder": "Open data folder",
  "startup.recoveryQuit": "Quit",
  "startup.recoveryDiagnosticsSaved": "The diagnostics file is saved.",
  "startup.recoveryActionFailed": "Maverick could not do this action.",
  "startup.databaseCheckTitle": "Checking the database",
  "startup.databaseCheckBody":
    "Maverick checks your data before it opens. With a large database, this can take a few minutes.",
});
