import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/mobile/notes";

export const messages = {
  "mobile.notes.title": "פתקים",
  "mobile.notes.search": "חיפוש פתקים",
  "mobile.notes.empty.title": "אין עדיין פתקים",
  "mobile.notes.empty.text":
    "הסוכנים כותבים כאן את מה שלמדו ומקשרים עם [[שם הפתק]]. כל סוכן בשרת הזה יכול לקרוא ולשנות את הפתקים האלה.",
  "mobile.notes.noMatch": "אין פתקים שמתאימים לחיפוש.",
  "mobile.notes.backlinks": "מקושר מתוך",
  "mobile.notes.truncated": "מוצגים כאן רק הפתקים החדשים ביותר.",
  "mobile.notes.cut": "הפתק הזה ארוך מכדי להציג אותו במלואו.",
  "mobile.notes.error.list": "לא ניתן לטעון את הפתקים.",
  "mobile.notes.error.read": "לא ניתן לפתוח את הפתק.",
  "mobile.notes.new": "פתק חדש",
  "mobile.notes.name": "שם הפתק",
  "mobile.notes.body": "תוכן הפתק",
  "mobile.notes.linkHint": "אפשר לקשר לפתק אחר עם [[שם הפתק]].",
  "mobile.notes.graph": "תרשים",
  "mobile.notes.graphLabel": "תרשים הפתקים המקושרים",
  "mobile.notes.fit": "הצגת כל הפתקים",
  "mobile.notes.error.save": "לא ניתן לשמור את הפתק.",
  "mobile.notes.offline": "יש להתחבר לשרת הזה כדי לראות את הפתקים שלו.",
  "mobile.notes.links": "מקשר אל",
} as const satisfies PartialTranslation<typeof source>;
