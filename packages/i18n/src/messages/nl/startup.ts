import type { PartialTranslation } from "../../message";
import type { messages as source } from "../en/startup";

export const messages = {
  "startup.failedTitle": "Friday kan niet starten",
  "startup.failedBody":
    "{message}\n\nJe lokale gegevens zijn niet gereset of overschreven. Bekijk de handleiding voor probleemoplossing voor herstelstappen.",
  "startup.damagedDataBody":
    "De Friday-gegevens op deze computer zijn beschadigd, en Friday kan ze niet openen. Je lokale gegevens zijn niet teruggezet of overschreven.\n\nVerwijder de Friday-gegevensmap niet. Maak er een kopie van voordat je het opnieuw probeert. Als Friday na een paar pogingen niet opent, toont het een herstelvenster. Daar kun je de diagnose exporteren en het bestand meesturen met je melding.",
  "startup.archiveChangedTitle": "Friday-bestanden zijn gewijzigd",
  "startup.archiveChangedBody":
    "Een ander programma heeft het Friday-bestand app.asar gewijzigd. Friday werkt nu, maar opent niet meer nadat je het afsluit.\n\nInstalleer Friday opnieuw om het te herstellen. Je lokale gegevens blijven bewaard.",
  "startup.archiveChangedDownload": "Friday downloaden",
  "startup.filesDamagedBody":
    "Sommige Friday-bestanden zijn beschadigd of ontbreken.\n\nInstalleer Friday opnieuw om het te herstellen. Je lokale gegevens blijven bewaard.",
  "startup.newerDataUpdatingTitle": "Friday wordt bijgewerkt",
  "startup.newerDataUpdatingBody":
    "Een nieuwere versie van Friday heeft je gegevens opgeslagen. Friday installeert de nieuwste versie en opent daarna opnieuw.\n\nJe lokale gegevens zijn niet gereset of overschreven.",
  "startup.newerDataTitle": "Installeer de nieuwste Friday",
  "startup.newerDataBody":
    "Een nieuwere versie van Friday heeft je gegevens opgeslagen, en deze versie ({version}) kan ze niet openen. Installeer de nieuwste versie om je gegevens te openen.\n\nJe lokale gegevens zijn niet gereset of overschreven.",
  "startup.newerDataDownload": "Friday downloaden",
  "startup.newerDataGuide": "Gids openen",
  "startup.newerDataQuit": "Stoppen",
  "startup.newerDataLoopTitle": "De nieuwste Friday opende niet",
  "startup.newerDataLoopBody":
    "Een nieuwere versie van Friday heeft je gegevens opgeslagen, en deze versie ({version}) kan ze niet openen. Friday {loopVersion} stopte meerdere keren achter elkaar voordat het opende, dus het wordt niet opnieuw geïnstalleerd.\n\nInstalleer een versie nieuwer dan {loopVersion} zodra er een beschikbaar is. Open de gids voor hulp.\n\nJe lokale gegevens zijn niet gereset of overschreven.",
  "startup.newerDataReleases": "Versies tonen",
  "startup.windowBlockedTitle": "Friday kon zijn venster niet openen",
  "startup.windowBlockedBody":
    "Beveiligingssoftware op deze computer heeft het Friday-venster waarschijnlijk gestopt. Installeer de nieuwste versie van Friday en start het daarna opnieuw. Opent Friday dan nog steeds niet, voeg Friday.exe dan in je beveiligingssoftware toe als vertrouwde toepassing. Slim app-beheer in Windows-beveiliging heeft hier geen instelling voor.\n\nJe lokale gegevens zijn niet gereset of overschreven.",
  "startup.windowBlockedUpdatingBody":
    "Beveiligingssoftware op deze computer heeft het Friday-venster waarschijnlijk gestopt. Friday installeert de nieuwste versie en opent daarna opnieuw.\n\nJe lokale gegevens zijn niet gereset of overschreven.",
  "startup.recoveryWindowTitle": "Friday-herstel",
  "startup.recoveryTitle": "Friday is niet geopend",
  "startup.recoveryBody": {
    one: "Friday {version} stopte voordat het openging, {count} keer achter elkaar. Je lokale gegevens zijn niet gewist of overschreven.",
    other:
      "Friday {version} stopte voordat het openging, {count} keer achter elkaar. Je lokale gegevens zijn niet gewist of overschreven.",
  },
  "startup.recoveryHint":
    "Probeer het opnieuw, of installeer de laatste versie die wel opende. Exporteer voor hulp de diagnose en stuur het bestand mee met je melding.",
  "startup.recoveryHintLatest":
    "Friday vond geen eerdere versie die je gegevens kan openen. Probeer het opnieuw, of installeer de nieuwste versie. Exporteer voor hulp de diagnose en stuur het bestand mee met je melding.",
  "startup.recoveryHintDamagedData":
    "De Friday-gegevens op deze computer zijn beschadigd. Een andere versie van Friday kan ze ook niet openen. Verwijder de gegevensmap niet: open hem en maak een kopie. Exporteer daarna de diagnose en stuur het bestand mee met je melding.",
  "startup.recoveryRetry": "Opnieuw",
  "startup.recoveryPreviousVersion": "Vorige versie downloaden",
  "startup.recoveryLatestVersion": "Nieuwste versie downloaden",
  "startup.recoveryExportDiagnostics": "Diagnose exporteren",
  "startup.recoveryOpenDataFolder": "Gegevensmap openen",
  "startup.recoveryQuit": "Stoppen",
  "startup.recoveryDiagnosticsSaved": "Het diagnosebestand is opgeslagen.",
  "startup.recoveryActionFailed": "Friday kon deze actie niet uitvoeren.",
  "startup.databaseCheckTitle": "Database controleren",
  "startup.databaseCheckBody":
    "Friday controleert je gegevens voordat het opent. Bij een grote database kan dit een paar minuten duren.",
} as const satisfies PartialTranslation<typeof source>;
