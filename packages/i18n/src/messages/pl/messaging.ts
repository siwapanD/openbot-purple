import type { PartialTranslation } from "../../message";
import type { messages as source } from "../en/messaging";

export const messages = {
  "messaging.help.invalid_token":
    "Slack nie akceptuje już Friday w tym obszarze roboczym. Mógł zostać odinstalowany. Połącz obszar roboczy ponownie.",
  "messaging.help.secret_storage_unavailable":
    "Friday nie może odczytać zapisanych tokenów na tym komputerze. Rozłącz obszar roboczy, a potem połącz go ponownie.",
  "messaging.help.relay_unavailable":
    "Friday nie może odbierać zdarzeń Slack na tym komputerze. Zaloguj się, nadaj temu komputerowi nazwę w ustawieniach serwera i nie zamykaj Friday.",
  "messaging.help.not_linked":
    "Ten obszar roboczy nie jest połączony z tym serwerem. Wybierz Połącz ponownie, aby go połączyć.",
  "messaging.discordHelp.invalid_token":
    "Discord nie akceptuje już Friday na tym serwerze Discord. Mógł zostać usunięty. Połącz serwer Discord ponownie.",
  "messaging.discordHelp.secret_storage_unavailable":
    "Friday nie może odczytać zapisanych tokenów na tym komputerze. Rozłącz serwer Discord, a potem połącz go ponownie.",
  "messaging.discordHelp.relay_unavailable":
    "Friday nie może odbierać zdarzeń Discord na tym komputerze. Zaloguj się, nadaj temu komputerowi nazwę w ustawieniach serwera i nie zamykaj Friday.",
  "messaging.discordHelp.not_linked":
    "Ten serwer Discord nie jest połączony z tym serwerem Friday. Wybierz Połącz ponownie, aby go połączyć.",
} as const satisfies PartialTranslation<typeof source>;
