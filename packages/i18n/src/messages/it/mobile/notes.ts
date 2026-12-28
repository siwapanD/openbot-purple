import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/mobile/notes";

export const messages = {
  "mobile.notes.title": "Note",
  "mobile.notes.search": "Cerca nelle note",
  "mobile.notes.empty.title": "Ancora nessuna nota",
  "mobile.notes.empty.text":
    "Gli agenti scrivono qui ciò che imparano e lo collegano con [[nome della nota]]. Ogni agente su questo server può leggere e modificare queste note.",
  "mobile.notes.noMatch": "Nessuna nota corrisponde alla ricerca.",
  "mobile.notes.backlinks": "Collegata da",
  "mobile.notes.truncated": "Qui compaiono solo le note più recenti.",
  "mobile.notes.cut": "Questa nota è troppo lunga per essere mostrata per intero.",
  "mobile.notes.error.list": "Impossibile caricare le note.",
  "mobile.notes.error.read": "Impossibile aprire la nota.",
  "mobile.notes.new": "Nuova nota",
  "mobile.notes.name": "Nome della nota",
  "mobile.notes.body": "Testo della nota",
  "mobile.notes.linkHint": "Collega un'altra nota con [[nome della nota]].",
  "mobile.notes.graph": "Grafo",
  "mobile.notes.graphLabel": "Grafo delle note collegate",
  "mobile.notes.fit": "Mostra tutte le note",
  "mobile.notes.error.save": "Impossibile salvare la nota.",
  "mobile.notes.offline": "Connettiti a questo server per vedere le sue note.",
  "mobile.notes.links": "Rimanda a",
} as const satisfies PartialTranslation<typeof source>;
