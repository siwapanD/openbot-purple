import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/status/host";

export const messages = {
  "status.host.registered": "Dieser Maverick wurde für den WebRTC-Zugriff registriert.",
  "status.host.keyRotated": "Serverschlüssel geändert. Gekoppelte Geräte bleiben gekoppelt.",
  "status.host.identityUpdated": "Serveridentität aktualisiert.",
  "status.host.starting": "WebRTC-Host wird gestartet…",
  "status.host.ready": "Dieser Maverick ist für WebRTC-Verbindungen bereit.",
  "status.host.readyEmailSubject": "Dein Maverick-Server ist bereit",
  "status.host.readyEmailTitle": "Dein Server ist bereit",
  "status.host.readyEmailInstructions":
    "Melde dich mit dieser E-Mail-Adresse bei Maverick an. Wähle dann {name} aus deiner Serverliste aus.",
  "status.host.readyEmailOpen": "Zu Maverick",
  "status.host.readyEmailHelp": "Brauchst du Hilfe? Antworte auf diese E-Mail.",
  "status.host.readyEmailFooter":
    "Du erhältst diese E-Mail, weil du einen individuell konfigurierten Server bestellt hast.",
  "status.host.signalLost": "Andere Geräte erreichen diesen Maverick gerade nicht. Er verbindet sich erneut.",
  "status.host.stopping": "Dieser Maverick wird auf privat gesetzt…",
  "status.host.private": "Dieser Maverick ist privat.",
  "status.host.removed":
    "Dieser Maverick wurde aus deinem Konto entfernt. Veröffentliche ihn erneut, um ihn zu teilen.",
} as const satisfies PartialTranslation<typeof source>;
