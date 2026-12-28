import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/mobile/notes";

export const messages = {
  "mobile.notes.title": "Заметки",
  "mobile.notes.search": "Поиск заметок",
  "mobile.notes.empty.title": "Заметок пока нет",
  "mobile.notes.empty.text":
    "Агенты записывают сюда то, что узнали, и связывают заметки через [[название заметки]]. Каждый агент на этом сервере может читать и менять их.",
  "mobile.notes.noMatch": "Нет заметок по вашему запросу.",
  "mobile.notes.backlinks": "Ссылки из",
  "mobile.notes.truncated": "Здесь показаны только самые новые заметки.",
  "mobile.notes.cut": "Эта заметка слишком длинная, чтобы показать её целиком.",
  "mobile.notes.error.list": "Не удалось загрузить заметки.",
  "mobile.notes.error.read": "Не удалось открыть заметку.",
  "mobile.notes.new": "Новая заметка",
  "mobile.notes.name": "Название заметки",
  "mobile.notes.body": "Текст заметки",
  "mobile.notes.linkHint": "Ссылка на другую заметку: [[название заметки]].",
  "mobile.notes.graph": "Граф",
  "mobile.notes.graphLabel": "Граф связанных заметок",
  "mobile.notes.fit": "Показать все заметки",
  "mobile.notes.error.save": "Не удалось сохранить заметку.",
  "mobile.notes.offline": "Подключитесь к этому серверу, чтобы увидеть его заметки.",
  "mobile.notes.links": "Ссылается на",
} as const satisfies PartialTranslation<typeof source>;
