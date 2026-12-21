import type { PartialTranslation } from "../../message";
import type { messages as source } from "../en/startup";

export const messages = {
  "startup.failedTitle": "Nie udało się uruchomić Friday",
  "startup.failedBody":
    "{message}\n\nTwoje lokalne dane nie zostały zresetowane ani nadpisane. Kroki przywracania znajdziesz w przewodniku rozwiązywania problemów.",
  "startup.damagedDataBody":
    "Dane Friday na tym komputerze są uszkodzone i Friday nie może ich otworzyć. Twoje lokalne dane nie zostały zresetowane ani nadpisane.\n\nNie usuwaj folderu danych Friday. Zrób jego kopię, zanim spróbujesz ponownie. Jeśli Friday nie otworzy się po kilku próbach, pokaże okno odzyskiwania. Tam możesz wyeksportować diagnostykę i wysłać plik ze zgłoszeniem.",
  "startup.archiveChangedTitle": "Pliki Friday zostały zmienione",
  "startup.archiveChangedBody":
    "Inny program zmienił plik app.asar Friday. Friday działa teraz, ale nie uruchomi się po zamknięciu.\n\nAby naprawić Friday, zainstaluj go ponownie. Twoje lokalne dane zostaną zachowane.",
  "startup.archiveChangedDownload": "Pobierz Friday",
  "startup.filesDamagedBody":
    "Niektóre pliki Friday są uszkodzone lub ich brakuje.\n\nAby naprawić Friday, zainstaluj go ponownie. Twoje lokalne dane zostaną zachowane.",
  "startup.newerDataUpdatingTitle": "Aktualizowanie Friday",
  "startup.newerDataUpdatingBody":
    "Nowsza wersja Friday zapisała Twoje dane. Friday instaluje najnowszą wersję, a potem uruchomi się ponownie.\n\nTwoje lokalne dane nie zostały zresetowane ani nadpisane.",
  "startup.newerDataTitle": "Zainstaluj najnowszy Friday",
  "startup.newerDataBody":
    "Nowsza wersja Friday zapisała Twoje dane, a ta wersja ({version}) nie może ich otworzyć. Zainstaluj najnowszą wersję, aby otworzyć swoje dane.\n\nTwoje lokalne dane nie zostały zresetowane ani nadpisane.",
  "startup.newerDataDownload": "Pobierz Friday",
  "startup.newerDataGuide": "Otwórz przewodnik",
  "startup.newerDataQuit": "Zakończ",
  "startup.newerDataLoopTitle": "Najnowszy Friday się nie otworzył",
  "startup.newerDataLoopBody":
    "Nowsza wersja Friday zapisała Twoje dane, a ta wersja ({version}) nie może ich otworzyć. Friday {loopVersion} kilka razy z rzędu zatrzymał się przed otwarciem, więc nie zostanie zainstalowany ponownie.\n\nZainstaluj wersję nowszą niż {loopVersion}, gdy będzie dostępna. Aby uzyskać pomoc, otwórz przewodnik.\n\nTwoje lokalne dane nie zostały zresetowane ani nadpisane.",
  "startup.newerDataReleases": "Pokaż wydania",
  "startup.windowBlockedTitle": "Friday nie mógł otworzyć okna",
  "startup.windowBlockedBody":
    "Oprogramowanie zabezpieczające na tym komputerze prawdopodobnie zatrzymało okno Friday. Zainstaluj najnowszą wersję Friday, a następnie uruchom go ponownie. Jeśli Friday nadal się nie otwiera, dodaj Friday.exe jako zaufaną aplikację w oprogramowaniu zabezpieczającym. Inteligentna kontrola aplikacji w Zabezpieczeniach Windows nie ma takiego ustawienia.\n\nTwoje lokalne dane nie zostały zresetowane ani nadpisane.",
  "startup.windowBlockedUpdatingBody":
    "Oprogramowanie zabezpieczające na tym komputerze prawdopodobnie zatrzymało okno Friday. Friday instaluje najnowszą wersję, a potem uruchomi się ponownie.\n\nTwoje lokalne dane nie zostały zresetowane ani nadpisane.",
  "startup.recoveryWindowTitle": "Odzyskiwanie Friday",
  "startup.recoveryTitle": "Friday się nie otworzył",
  "startup.recoveryBody": {
    one: "Friday {version} zatrzymał się przed otwarciem {count} raz z rzędu. Twoje lokalne dane nie zostały zresetowane ani nadpisane.",
    few: "Friday {version} zatrzymał się przed otwarciem {count} razy z rzędu. Twoje lokalne dane nie zostały zresetowane ani nadpisane.",
    many: "Friday {version} zatrzymał się przed otwarciem {count} razy z rzędu. Twoje lokalne dane nie zostały zresetowane ani nadpisane.",
    other:
      "Friday {version} zatrzymał się przed otwarciem {count} razy z rzędu. Twoje lokalne dane nie zostały zresetowane ani nadpisane.",
  },
  "startup.recoveryHint":
    "Spróbuj ponownie albo zainstaluj ostatnią wersję, która się otwierała. Aby uzyskać pomoc, wyeksportuj diagnostykę i wyślij plik ze zgłoszeniem.",
  "startup.recoveryHintLatest":
    "Friday nie znalazł wcześniejszej wersji, która może otworzyć Twoje dane. Spróbuj ponownie albo zainstaluj najnowszą wersję. Aby uzyskać pomoc, wyeksportuj diagnostykę i wyślij plik ze zgłoszeniem.",
  "startup.recoveryHintDamagedData":
    "Dane Friday na tym komputerze są uszkodzone. Inna wersja Friday też ich nie otworzy. Nie usuwaj folderu danych: otwórz go i zrób kopię. Potem wyeksportuj diagnostykę i wyślij plik ze zgłoszeniem.",
  "startup.recoveryRetry": "Spróbuj ponownie",
  "startup.recoveryPreviousVersion": "Pobierz poprzednią wersję",
  "startup.recoveryLatestVersion": "Pobierz najnowszą wersję",
  "startup.recoveryExportDiagnostics": "Eksportuj diagnostykę",
  "startup.recoveryOpenDataFolder": "Otwórz folder danych",
  "startup.recoveryQuit": "Zakończ",
  "startup.recoveryDiagnosticsSaved": "Plik diagnostyki został zapisany.",
  "startup.recoveryActionFailed": "Friday nie mógł wykonać tej czynności.",
  "startup.databaseCheckTitle": "Sprawdzanie bazy danych",
  "startup.databaseCheckBody":
    "Friday sprawdza Twoje dane przed otwarciem. Przy dużej bazie danych może to potrwać kilka minut.",
} as const satisfies PartialTranslation<typeof source>;
