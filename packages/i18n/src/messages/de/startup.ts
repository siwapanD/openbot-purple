import type { PartialTranslation } from "../../message";
import type { messages as source } from "../en/startup";

export const messages = {
  "startup.failedTitle": "Friday konnte nicht starten",
  "startup.failedBody":
    "{message}\n\nDeine lokalen Daten wurden weder zurückgesetzt noch überschrieben. Schritte zur Wiederherstellung findest du in der Anleitung zur Fehlerbehebung.",
  "startup.damagedDataBody":
    "Die Friday-Daten auf diesem Computer sind beschädigt, und Friday kann sie nicht öffnen. Deine lokalen Daten wurden weder zurückgesetzt noch überschrieben.\n\nLösche den Friday-Datenordner nicht. Erstelle eine Kopie davon, bevor du es erneut versuchst. Wenn Friday nach mehreren Versuchen nicht öffnet, zeigt es ein Wiederherstellungsfenster. Dort kannst du die Diagnosedaten exportieren und die Datei mit deinem Bericht senden.",
  "startup.archiveChangedTitle": "Friday-Dateien wurden geändert",
  "startup.archiveChangedBody":
    "Ein anderes Programm hat die Friday-Datei app.asar geändert. Friday läuft jetzt, startet aber nicht mehr, wenn du es beendest.\n\nInstalliere Friday erneut, um es zu reparieren. Deine lokalen Daten bleiben erhalten.",
  "startup.archiveChangedDownload": "Friday laden",
  "startup.filesDamagedBody":
    "Einige Friday-Dateien sind beschädigt oder fehlen.\n\nInstalliere Friday erneut, um es zu reparieren. Deine lokalen Daten bleiben erhalten.",
  "startup.newerDataUpdatingTitle": "Friday wird aktualisiert",
  "startup.newerDataUpdatingBody":
    "Eine neuere Version von Friday hat deine Daten gespeichert. Friday installiert die neueste Version und startet dann neu.\n\nDeine lokalen Daten wurden nicht zurückgesetzt oder überschrieben.",
  "startup.newerDataTitle": "Neueste Friday-Version installieren",
  "startup.newerDataBody":
    "Eine neuere Version von Friday hat deine Daten gespeichert, und diese Version ({version}) kann sie nicht öffnen. Installiere die neueste Version, um deine Daten zu öffnen.\n\nDeine lokalen Daten wurden nicht zurückgesetzt oder überschrieben.",
  "startup.newerDataDownload": "Friday laden",
  "startup.newerDataGuide": "Anleitung öffnen",
  "startup.newerDataQuit": "Beenden",
  "startup.newerDataLoopTitle": "Das neueste Friday hat sich nicht geöffnet",
  "startup.newerDataLoopBody":
    "Eine neuere Version von Friday hat deine Daten gespeichert, und diese Version ({version}) kann sie nicht öffnen. Friday {loopVersion} wurde mehrmals hintereinander vor dem Öffnen beendet und wird daher nicht erneut installiert.\n\nInstalliere eine Version neuer als {loopVersion}, sobald eine verfügbar ist. Für Hilfe öffne die Anleitung.\n\nDeine lokalen Daten wurden nicht zurückgesetzt oder überschrieben.",
  "startup.newerDataReleases": "Versionen anzeigen",
  "startup.windowBlockedTitle": "Friday konnte sein Fenster nicht öffnen",
  "startup.windowBlockedBody":
    "Sicherheitssoftware auf diesem Computer hat wahrscheinlich das Friday-Fenster gestoppt. Installiere die neueste Version von Friday und starte sie dann erneut. Wenn Friday danach nicht öffnet, füge Friday.exe in deiner Sicherheitssoftware als vertrauenswürdige Anwendung hinzu. Die intelligente App-Steuerung in der Windows-Sicherheit hat dafür keine Einstellung.\n\nDeine lokalen Daten wurden nicht zurückgesetzt oder überschrieben.",
  "startup.windowBlockedUpdatingBody":
    "Sicherheitssoftware auf diesem Computer hat wahrscheinlich das Friday-Fenster gestoppt. Friday installiert die neueste Version und startet dann neu.\n\nDeine lokalen Daten wurden nicht zurückgesetzt oder überschrieben.",
  "startup.recoveryWindowTitle": "Friday-Wiederherstellung",
  "startup.recoveryTitle": "Friday wurde nicht geöffnet",
  "startup.recoveryBody": {
    one: "Friday {version} wurde {count} Mal in Folge vor dem Öffnen beendet. Deine lokalen Daten wurden nicht zurückgesetzt oder überschrieben.",
    other:
      "Friday {version} wurde {count} Mal in Folge vor dem Öffnen beendet. Deine lokalen Daten wurden nicht zurückgesetzt oder überschrieben.",
  },
  "startup.recoveryHint":
    "Versuche es erneut oder installiere die letzte Version, die sich geöffnet hat. Für Hilfe exportiere die Diagnosedaten und sende die Datei mit deinem Bericht.",
  "startup.recoveryHintLatest":
    "Friday hat keine frühere Version gefunden, die deine Daten öffnen kann. Versuche es erneut oder installiere die neueste Version. Für Hilfe exportiere die Diagnosedaten und sende die Datei mit deinem Bericht.",
  "startup.recoveryHintDamagedData":
    "Die Friday-Daten auf diesem Computer sind beschädigt. Eine andere Friday-Version kann sie auch nicht öffnen. Lösche den Datenordner nicht: Öffne ihn und erstelle eine Kopie. Exportiere dann die Diagnosedaten und sende die Datei mit deinem Bericht.",
  "startup.recoveryRetry": "Wiederholen",
  "startup.recoveryPreviousVersion": "Vorherige Version laden",
  "startup.recoveryLatestVersion": "Neueste Version laden",
  "startup.recoveryExportDiagnostics": "Diagnose exportieren",
  "startup.recoveryOpenDataFolder": "Datenordner öffnen",
  "startup.recoveryQuit": "Beenden",
  "startup.recoveryDiagnosticsSaved": "Die Diagnosedatei ist gespeichert.",
  "startup.recoveryActionFailed": "Friday konnte diese Aktion nicht ausführen.",
  "startup.databaseCheckTitle": "Datenbank wird geprüft",
  "startup.databaseCheckBody":
    "Friday prüft deine Daten, bevor es sich öffnet. Bei einer großen Datenbank kann das einige Minuten dauern.",
} as const satisfies PartialTranslation<typeof source>;
