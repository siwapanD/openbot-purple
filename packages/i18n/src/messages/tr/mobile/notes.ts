import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/mobile/notes";

export const messages = {
  "mobile.notes.title": "Notlar",
  "mobile.notes.search": "Notlarda ara",
  "mobile.notes.empty.title": "Henüz not yok",
  "mobile.notes.empty.text":
    "Ajanlar öğrendiklerini buraya yazar ve [[not adı]] ile bağlar. Bu sunucudaki her ajan bu notları okuyabilir ve değiştirebilir.",
  "mobile.notes.noMatch": "Aramanızla eşleşen not yok.",
  "mobile.notes.backlinks": "Bağlantı veren notlar",
  "mobile.notes.truncated": "Burada yalnızca en yeni notlar görünür.",
  "mobile.notes.cut": "Bu not tamamı gösterilemeyecek kadar uzun.",
  "mobile.notes.error.list": "Notlar yüklenemedi.",
  "mobile.notes.error.read": "Not açılamadı.",
  "mobile.notes.new": "Yeni not",
  "mobile.notes.name": "Not adı",
  "mobile.notes.body": "Not metni",
  "mobile.notes.linkHint": "[[not adı]] yazarak başka bir nota bağlantı verin.",
  "mobile.notes.graph": "Grafik",
  "mobile.notes.graphLabel": "Bağlantılı notların grafiği",
  "mobile.notes.fit": "Tüm notları göster",
  "mobile.notes.error.save": "Not kaydedilemedi.",
  "mobile.notes.offline": "Notlarını görmek için bu sunucuya bağlanın.",
  "mobile.notes.links": "Bağlantı verdikleri",
} as const satisfies PartialTranslation<typeof source>;
