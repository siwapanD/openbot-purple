import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/mobile/notes";

export const messages = {
  "mobile.notes.title": "Notas",
  "mobile.notes.search": "Buscar notas",
  "mobile.notes.empty.title": "Aún no hay notas",
  "mobile.notes.empty.text":
    "Los agentes escriben aquí lo que aprenden y lo enlazan con [[nombre de la nota]]. Todos los agentes de este servidor pueden leer y cambiar estas notas.",
  "mobile.notes.noMatch": "Ninguna nota coincide con la búsqueda.",
  "mobile.notes.backlinks": "Enlazada desde",
  "mobile.notes.truncated": "Aquí solo aparecen las notas más recientes.",
  "mobile.notes.cut": "Esta nota es demasiado larga para mostrarla entera.",
  "mobile.notes.error.list": "No se pudieron cargar las notas.",
  "mobile.notes.error.read": "No se pudo abrir la nota.",
  "mobile.notes.new": "Nota nueva",
  "mobile.notes.name": "Nombre de la nota",
  "mobile.notes.body": "Texto de la nota",
  "mobile.notes.linkHint": "Enlaza otra nota con [[nombre de la nota]].",
  "mobile.notes.graph": "Grafo",
  "mobile.notes.graphLabel": "Grafo de notas enlazadas",
  "mobile.notes.fit": "Mostrar todas las notas",
  "mobile.notes.error.save": "No se pudo guardar la nota.",
  "mobile.notes.offline": "Conéctate a este servidor para ver sus notas.",
  "mobile.notes.links": "Enlaza a",
} as const satisfies PartialTranslation<typeof source>;
