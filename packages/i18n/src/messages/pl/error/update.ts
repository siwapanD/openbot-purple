import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/error/update";

export const messages = {
  "error.update.unsupported": "Aktualizacje są dostępne w zainstalowanych wersjach desktopowych.",
  "error.update.notReady": "Aktualizacja nie jest gotowa do instalacji.",
  "error.update.restartFailed": "Friday nie mógł uruchomić się ponownie, aby zainstalować aktualizację.",
  "error.update.downloadStalled": "Pobieranie aktualizacji przestało odpowiadać. Spróbuj ponownie.",
  "error.update.downloadStopped":
    "Pobieranie aktualizacji zostało przerwane. Sprawdź połączenie z internetem, a potem spróbuj ponownie.",
  "error.update.installFailed":
    "Nie udało się zainstalować aktualizacji. Zamknij i otwórz ponownie Friday, a potem spróbuj ponownie.",
  "error.update.notInstalled":
    "Ostatnie ponowne uruchomienie nie zainstalowało aktualizacji. Uruchom ponownie, aby spróbować jeszcze raz.",
  "error.update.notInstalledAgain":
    "Aktualizacja znowu się nie zainstalowała. Uruchom ponownie, aby otworzyć stronę pobierania, i zainstaluj Friday z tej strony.",
  "error.update.needsAdministrator":
    "Friday nie mógł sam zainstalować aktualizacji, ponieważ macOS prosi o hasło administratora, aby zastąpić Friday. Kliknij Restart na tym komputerze, a potem wpisz hasło.",
  "error.update.downloadFailed": "Nie udało się pobrać aktualizacji. Spróbuj ponownie.",
  "error.update.signatureNotConfirmed":
    "Friday nie mógł zweryfikować aktualizacji. Spróbuj ponownie. Jeśli błąd się powtarza, pobierz Friday ze strony openbot.run/download.",
  "error.update.macSignatureRejected":
    "System macOS nie mógł zweryfikować podpisu aktualizacji. Pobierz Friday ze strony openbot.run/download i zainstaluj go ręcznie.",
  "error.update.checkFailed": "Nie udało się sprawdzić aktualizacji. Spróbuj ponownie.",
  "error.update.checkStalled": "Sprawdzanie aktualizacji przestało odpowiadać. Spróbuj ponownie.",
  "error.update.checkOffline":
    "Nie udało się połączyć z usługą aktualizacji. Sprawdź połączenie z internetem i spróbuj ponownie.",
  "error.update.checkUnavailable":
    "Usługa aktualizacji nie odpowiedziała. Friday sam spróbuje ponownie za kilka minut.",
  "error.update.checkNoRelease":
    "Nie znaleziono opublikowanej aktualizacji dla tej platformy. Friday sam spróbuje ponownie za kilka minut.",
  "error.update.managedByNix": "Aktualizacje tej kopii Friday instaluje Nix. Zaktualizuj ją przez Nix.",
  "error.update.managedByHost":
    "Aktualizacje na tym Macu instaluje host. Aktualizacja pozostaje gotowa do czasu konserwacji hosta.",
  "error.update.siblingSession":
    "Inna sesja Friday nadal działa z tej aplikacji. Najpierw zatrzymaj Friday na każdym innym koncie użytkownika macOS, a potem ponownie zainstaluj aktualizację.",
  "error.update.siblingSessionSameAccount":
    "Inny proces Friday nadal działa na tym koncie użytkownika. Zamknij go, a potem ponownie zainstaluj aktualizację.",
  "error.update.siblingCheckFailed": "Nie udało się sprawdzić innych sesji Friday. Spróbuj ponownie przed instalacją.",
  "error.update.readOnlyLocation":
    "Friday nie może instalować aktualizacji z tej lokalizacji. Zamknij Friday. W Finderze przeciągnij Friday do folderu Aplikacje (jeśli już tam jest, przeciągnij go na zewnątrz i z powrotem). Następnie otwórz Friday i zainstaluj aktualizację ponownie.",
  "error.update.appImageMissing":
    "Friday nie może zainstalować aktualizacji, ponieważ jego plik AppImage został przeniesiony, zmieniono jego nazwę lub go zastąpiono. Zamknij Friday, a następnie ponownie otwórz plik AppImage.",
  "error.update.appImageReadOnly":
    "Friday nie może instalować aktualizacji w folderze swojego pliku AppImage. Zamknij Friday, przenieś plik AppImage do folderu w swoim folderze domowym, a następnie otwórz go i ponownie zainstaluj aktualizację.",
  "error.update.remoteDisabled": "Aktualizacje od administratorów serwera są wyłączone na tym komputerze.",
  "error.update.restartStarted": "Friday już uruchamia się ponownie, aby zainstalować aktualizację.",
  "error.update.alreadyRestarting": "Friday już uruchamia się ponownie.",
} as const satisfies PartialTranslation<typeof source>;
