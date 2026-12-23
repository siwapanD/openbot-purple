import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/status/host";

export const messages = {
  "status.host.registered": "Zarejestrowano ten Friday do dostępu przez WebRTC.",
  "status.host.keyRotated": "Zmieniono klucz serwera. Sparowane urządzenia pozostają sparowane.",
  "status.host.identityUpdated": "Zaktualizowano tożsamość serwera.",
  "status.host.starting": "Uruchamianie hosta WebRTC…",
  "status.host.ready": "Ten Friday jest gotowy na połączenia WebRTC.",
  "status.host.readyEmailSubject": "Twój serwer Friday jest gotowy",
  "status.host.readyEmailTitle": "Twój serwer jest gotowy",
  "status.host.readyEmailInstructions":
    "Zaloguj się do Friday za pomocą tego adresu e-mail. Następnie wybierz {name} z listy serwerów.",
  "status.host.readyEmailOpen": "Przejdź do Friday",
  "status.host.readyEmailHelp": "Potrzebujesz pomocy? Odpowiedz na tę wiadomość.",
  "status.host.readyEmailFooter": "Otrzymujesz tę wiadomość w związku z zamówieniem serwera o własnej konfiguracji.",
  "status.host.signalLost": "Inne urządzenia nie mogą teraz połączyć się z tym Fridayem. Łączy się ponownie.",
  "status.host.stopping": "Ustawianie tego serwera Friday jako prywatnego…",
  "status.host.private": "Ten Friday jest prywatny.",
  "status.host.removed": "Ten Friday został usunięty z Twojego konta. Opublikuj go ponownie, aby go udostępnić.",
} as const satisfies PartialTranslation<typeof source>;
