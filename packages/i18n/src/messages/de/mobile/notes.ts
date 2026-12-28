import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/mobile/notes";

export const messages = {
  "mobile.notes.title": "Notizen",
  "mobile.notes.search": "Notizen suchen",
  "mobile.notes.empty.title": "Noch keine Notizen",
  "mobile.notes.empty.text":
    "Agenten halten hier fest, was sie lernen, und verknüpfen es mit [[Notizname]]. Jeder Agent auf diesem Server kann diese Notizen lesen und ändern.",
  "mobile.notes.noMatch": "Keine Notiz passt zu deiner Suche.",
  "mobile.notes.backlinks": "Verlinkt von",
  "mobile.notes.truncated": "Hier stehen nur die neuesten Notizen.",
  "mobile.notes.cut": "Diese Notiz ist zu lang, um sie ganz anzuzeigen.",
  "mobile.notes.error.list": "Die Notizen konnten nicht geladen werden.",
  "mobile.notes.error.read": "Die Notiz konnte nicht geöffnet werden.",
  "mobile.notes.new": "Neue Notiz",
  "mobile.notes.name": "Name der Notiz",
  "mobile.notes.body": "Text der Notiz",
  "mobile.notes.linkHint": "Verlinke eine andere Notiz mit [[Name der Notiz]].",
  "mobile.notes.graph": "Graph",
  "mobile.notes.graphLabel": "Graph der verlinkten Notizen",
  "mobile.notes.fit": "Alle Notizen zeigen",
  "mobile.notes.error.save": "Die Notiz konnte nicht gespeichert werden.",
  "mobile.notes.offline": "Verbinde dich mit diesem Server, um seine Notizen zu sehen.",
  "mobile.notes.links": "Verlinkt auf",
} as const satisfies PartialTranslation<typeof source>;
