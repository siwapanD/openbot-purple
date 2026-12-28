import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/mobile/notes";

export const messages = {
  "mobile.notes.title": "Notatki",
  "mobile.notes.search": "Szukaj notatek",
  "mobile.notes.empty.title": "Nie ma jeszcze notatek",
  "mobile.notes.empty.text":
    "Agenci zapisują tu to, czego się dowiedzą, i łączą notatki przez [[nazwa notatki]]. Każdy agent na tym serwerze może je czytać i zmieniać.",
  "mobile.notes.noMatch": "Żadna notatka nie pasuje do wyszukiwania.",
  "mobile.notes.backlinks": "Linki z notatek",
  "mobile.notes.truncated": "Widać tu tylko najnowsze notatki.",
  "mobile.notes.cut": "Ta notatka jest zbyt długa, aby pokazać ją w całości.",
  "mobile.notes.error.list": "Nie udało się wczytać notatek.",
  "mobile.notes.error.read": "Nie udało się otworzyć notatki.",
  "mobile.notes.new": "Nowa notatka",
  "mobile.notes.name": "Nazwa notatki",
  "mobile.notes.body": "Treść notatki",
  "mobile.notes.linkHint": "Połącz z inną notatką, wpisując [[nazwa notatki]].",
  "mobile.notes.graph": "Graf",
  "mobile.notes.graphLabel": "Graf połączonych notatek",
  "mobile.notes.fit": "Pokaż wszystkie notatki",
  "mobile.notes.error.save": "Nie udało się zapisać notatki.",
  "mobile.notes.offline": "Połącz się z tym serwerem, aby zobaczyć jego notatki.",
  "mobile.notes.links": "Odsyła do",
} as const satisfies PartialTranslation<typeof source>;
