import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/mobile/notes";

export const messages = {
  "mobile.notes.title": "Notities",
  "mobile.notes.search": "Notities zoeken",
  "mobile.notes.empty.title": "Nog geen notities",
  "mobile.notes.empty.text":
    "Agents schrijven hier wat ze leren en koppelen het met [[naam van notitie]]. Elke agent op deze server kan deze notities lezen en wijzigen.",
  "mobile.notes.noMatch": "Geen notities gevonden.",
  "mobile.notes.backlinks": "Gelinkt vanuit",
  "mobile.notes.truncated": "Hier staan alleen de nieuwste notities.",
  "mobile.notes.cut": "Deze notitie is te lang om helemaal te tonen.",
  "mobile.notes.error.list": "Kan de notities niet laden.",
  "mobile.notes.error.read": "Kan de notitie niet openen.",
  "mobile.notes.new": "Nieuwe notitie",
  "mobile.notes.name": "Naam van de notitie",
  "mobile.notes.body": "Tekst van de notitie",
  "mobile.notes.linkHint": "Link naar een andere notitie met [[naam van notitie]].",
  "mobile.notes.graph": "Graaf",
  "mobile.notes.graphLabel": "Graaf van gekoppelde notities",
  "mobile.notes.fit": "Alle notities tonen",
  "mobile.notes.error.save": "Kan de notitie niet opslaan.",
  "mobile.notes.offline": "Maak verbinding met deze server om de notities te zien.",
  "mobile.notes.links": "Verwijst naar",
} as const satisfies PartialTranslation<typeof source>;
