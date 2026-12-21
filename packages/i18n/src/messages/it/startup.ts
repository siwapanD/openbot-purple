import type { PartialTranslation } from "../../message";
import type { messages as source } from "../en/startup";

export const messages = {
  "startup.failedTitle": "Non è stato possibile avviare Friday",
  "startup.failedBody":
    "{message}\n\nI tuoi dati locali non sono stati reimpostati né sovrascritti. Per i passaggi di ripristino, consulta la guida alla risoluzione dei problemi.",
  "startup.damagedDataBody":
    "I dati di Friday su questo computer sono danneggiati e Friday non riesce ad aprirli. I tuoi dati locali non sono stati reimpostati né sovrascritti.\n\nNon eliminare la cartella dati di Friday. Fanne una copia prima di riprovare. Se Friday non si apre dopo alcuni tentativi, mostra una finestra di ripristino. Lì puoi esportare la diagnostica e inviare il file con la tua segnalazione.",
  "startup.archiveChangedTitle": "I file di Friday sono stati modificati",
  "startup.archiveChangedBody":
    "Un altro programma ha modificato il file app.asar di Friday. Friday ora funziona, ma non si aprirà più dopo la chiusura.\n\nPer ripararlo, installa di nuovo Friday. I tuoi dati locali restano.",
  "startup.archiveChangedDownload": "Scarica Friday",
  "startup.filesDamagedBody":
    "Alcuni file di Friday sono danneggiati o mancanti.\n\nPer ripararlo, installa di nuovo Friday. I tuoi dati locali restano.",
  "startup.newerDataUpdatingTitle": "Aggiornamento di Friday",
  "startup.newerDataUpdatingBody":
    "Una versione più recente di Friday ha salvato i tuoi dati. Friday installa l’ultima versione e poi si riapre.\n\nI tuoi dati locali non sono stati reimpostati né sovrascritti.",
  "startup.newerDataTitle": "Installa l’ultima versione di Friday",
  "startup.newerDataBody":
    "Una versione più recente di Friday ha salvato i tuoi dati e questa versione ({version}) non può aprirli. Installa l’ultima versione per aprire i tuoi dati.\n\nI tuoi dati locali non sono stati reimpostati né sovrascritti.",
  "startup.newerDataDownload": "Scarica Friday",
  "startup.newerDataGuide": "Apri guida",
  "startup.newerDataQuit": "Esci",
  "startup.newerDataLoopTitle": "L’ultima versione di Friday non si è aperta",
  "startup.newerDataLoopBody":
    "Una versione più recente di Friday ha salvato i tuoi dati e questa versione ({version}) non può aprirli. Friday {loopVersion} si è fermato prima di aprirsi più volte di seguito, quindi non viene installato di nuovo.\n\nInstalla una versione più recente di {loopVersion} quando sarà disponibile. Per ricevere aiuto, apri la guida.\n\nI tuoi dati locali non sono stati reimpostati né sovrascritti.",
  "startup.newerDataReleases": "Mostra versioni",
  "startup.windowBlockedTitle": "Friday non è riuscito ad aprire la sua finestra",
  "startup.windowBlockedBody":
    "Probabilmente un software di sicurezza su questo computer ha fermato la finestra di Friday. Installa l’ultima versione di Friday, poi avvialo di nuovo. Se Friday ancora non si apre, aggiungi Friday.exe come applicazione attendibile nel tuo software di sicurezza. Il Controllo intelligente delle app di Sicurezza di Windows non ha un’impostazione per questo.\n\nI tuoi dati locali non sono stati reimpostati né sovrascritti.",
  "startup.windowBlockedUpdatingBody":
    "Probabilmente un software di sicurezza su questo computer ha fermato la finestra di Friday. Friday installa l’ultima versione e poi si riapre.\n\nI tuoi dati locali non sono stati reimpostati né sovrascritti.",
  "startup.recoveryWindowTitle": "Ripristino di Friday",
  "startup.recoveryTitle": "Friday non si è aperto",
  "startup.recoveryBody": {
    one: "Friday {version} si è chiuso prima di aprirsi, {count} volta di seguito. I tuoi dati locali non sono stati reimpostati né sovrascritti.",
    other:
      "Friday {version} si è chiuso prima di aprirsi, {count} volte di seguito. I tuoi dati locali non sono stati reimpostati né sovrascritti.",
  },
  "startup.recoveryHint":
    "Riprova, oppure installa l’ultima versione che si è aperta. Per ricevere aiuto, esporta la diagnostica e invia il file con la tua segnalazione.",
  "startup.recoveryHintLatest":
    "Friday non ha trovato una versione precedente che possa aprire i tuoi dati. Riprova, oppure installa l’ultima versione. Per ricevere aiuto, esporta la diagnostica e invia il file con la tua segnalazione.",
  "startup.recoveryHintDamagedData":
    "I dati di Friday su questo computer sono danneggiati. Anche un’altra versione di Friday non riesce ad aprirli. Non eliminare la cartella dati: aprila e fanne una copia. Poi esporta la diagnostica e invia il file con la tua segnalazione.",
  "startup.recoveryRetry": "Riprova",
  "startup.recoveryPreviousVersion": "Scarica versione precedente",
  "startup.recoveryLatestVersion": "Scarica ultima versione",
  "startup.recoveryExportDiagnostics": "Esporta diagnostica",
  "startup.recoveryOpenDataFolder": "Apri cartella dati",
  "startup.recoveryQuit": "Esci",
  "startup.recoveryDiagnosticsSaved": "Il file di diagnostica è stato salvato.",
  "startup.recoveryActionFailed": "Friday non è riuscito a eseguire questa azione.",
  "startup.databaseCheckTitle": "Controllo del database",
  "startup.databaseCheckBody":
    "Friday controlla i tuoi dati prima di aprirsi. Con un database grande, può richiedere alcuni minuti.",
} as const satisfies PartialTranslation<typeof source>;
