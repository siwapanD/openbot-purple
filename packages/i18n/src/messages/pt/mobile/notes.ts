import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/mobile/notes";

export const messages = {
  "mobile.notes.title": "Notas",
  "mobile.notes.search": "Buscar notas",
  "mobile.notes.empty.title": "Ainda não há notas",
  "mobile.notes.empty.text":
    "Os agentes escrevem aqui o que aprendem e ligam as notas com [[nome da nota]]. Todos os agentes deste servidor podem ler e alterar estas notas.",
  "mobile.notes.noMatch": "Nenhuma nota corresponde à busca.",
  "mobile.notes.backlinks": "Links de",
  "mobile.notes.truncated": "Só as notas mais recentes aparecem aqui.",
  "mobile.notes.cut": "Esta nota é longa demais para ser mostrada por inteiro.",
  "mobile.notes.error.list": "Não foi possível carregar as notas.",
  "mobile.notes.error.read": "Não foi possível abrir a nota.",
  "mobile.notes.new": "Nova nota",
  "mobile.notes.name": "Nome da nota",
  "mobile.notes.body": "Texto da nota",
  "mobile.notes.linkHint": "Vincule outra nota com [[nome da nota]].",
  "mobile.notes.graph": "Grafo",
  "mobile.notes.graphLabel": "Grafo das notas vinculadas",
  "mobile.notes.fit": "Mostrar todas as notas",
  "mobile.notes.error.save": "Não foi possível salvar a nota.",
  "mobile.notes.offline": "Conecte-se a este servidor para ver as notas.",
  "mobile.notes.links": "Links para",
} as const satisfies PartialTranslation<typeof source>;
