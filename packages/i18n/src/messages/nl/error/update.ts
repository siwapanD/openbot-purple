import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/error/update";

export const messages = {
  "error.update.unsupported": "Updates zijn beschikbaar in geïnstalleerde desktopbuilds.",
  "error.update.notReady": "Er is geen update klaar om te installeren.",
  "error.update.restartFailed": "Maverick kon niet herstarten om de update te installeren.",
  "error.update.downloadStalled": "De download van de update reageert niet meer. Probeer het opnieuw.",
  "error.update.downloadStopped":
    "De download van de update is gestopt. Controleer de internetverbinding en probeer het opnieuw.",
  "error.update.installFailed":
    "Kan de update niet installeren. Stop Maverick, open het opnieuw en probeer het nog eens.",
  "error.update.notInstalled":
    "Bij de laatste herstart is de update niet geïnstalleerd. Start opnieuw om het nog eens te proberen.",
  "error.update.notInstalledAgain":
    "De update is opnieuw niet geïnstalleerd. Start opnieuw om de downloadpagina te openen en installeer Maverick vanaf daar.",
  "error.update.needsAdministrator":
    "Maverick kon de update niet zelf installeren, omdat macOS om een beheerderswachtwoord vraagt om Maverick te vervangen. Klik op deze computer op Herstarten en voer dan het wachtwoord in.",
  "error.update.downloadFailed": "Kan de update niet downloaden. Probeer het opnieuw.",
  "error.update.signatureNotConfirmed":
    "Maverick kan de update niet verifiëren. Probeer het opnieuw. Blijft deze fout terugkomen, download Maverick dan via openbot.run/download.",
  "error.update.macSignatureRejected":
    "macOS kon de handtekening van de update niet verifiëren. Download Maverick van openbot.run/download en installeer het handmatig.",
  "error.update.checkFailed": "Kan niet controleren op updates. Probeer het opnieuw.",
  "error.update.checkStalled": "De controle op updates reageert niet meer. Probeer het opnieuw.",
  "error.update.checkOffline":
    "Kan de updateservice niet bereiken. Controleer je internetverbinding en probeer het opnieuw.",
  "error.update.checkUnavailable":
    "De updateservice reageerde niet. Maverick probeert het over een paar minuten zelf opnieuw.",
  "error.update.checkNoRelease":
    "Er is geen gepubliceerde update gevonden voor dit platform. Maverick probeert het over een paar minuten zelf opnieuw.",
  "error.update.managedByNix": "Nix installeert updates voor deze kopie van Maverick. Werk hem bij met Nix.",
  "error.update.managedByHost":
    "Updates op deze Mac worden door de host geïnstalleerd. De update blijft klaarstaan tot het onderhoud van de host draait.",
  "error.update.siblingSession":
    "Er draait nog een andere Maverick-sessie vanuit deze app. Stop Maverick eerst in alle andere macOS-gebruikersaccounts en installeer de update dan opnieuw.",
  "error.update.siblingSessionSameAccount":
    "Er draait nog een ander Maverick-proces in dit gebruikersaccount. Stop het en installeer de update dan opnieuw.",
  "error.update.siblingCheckFailed":
    "Kan andere Maverick-sessies niet controleren. Probeer het opnieuw voordat je installeert.",
  "error.update.readOnlyLocation":
    "Maverick kan vanaf deze locatie geen updates installeren. Sluit Maverick af. Sleep Maverick in de Finder naar de map Apps (staat het er al, sleep het er dan uit en weer in). Open Maverick daarna en installeer de update opnieuw.",
  "error.update.appImageMissing":
    "Maverick kan de update niet installeren, omdat het AppImage-bestand is verplaatst, hernoemd of vervangen. Sluit Maverick af en open het AppImage-bestand opnieuw.",
  "error.update.appImageReadOnly":
    "Maverick kan geen updates installeren in de map van het AppImage-bestand. Sluit Maverick af, verplaats het AppImage-bestand naar een map in je thuismap, open het en installeer de update opnieuw.",
  "error.update.remoteDisabled": "Updates door serverbeheerders staan uit op deze computer.",
  "error.update.restartStarted": "Maverick herstart al om de update te installeren.",
  "error.update.alreadyRestarting": "Maverick herstart al.",
} as const satisfies PartialTranslation<typeof source>;
