import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/mobile/notes";

export const messages = {
  "mobile.notes.title": "الملاحظات",
  "mobile.notes.search": "البحث في الملاحظات",
  "mobile.notes.empty.title": "لا توجد ملاحظات بعد",
  "mobile.notes.empty.text":
    "يكتب الوكلاء هنا ما يتعلمونه ويربطونه بصيغة [[اسم الملاحظة]]. يمكن لكل وكيل على هذا الخادم قراءة هذه الملاحظات وتعديلها.",
  "mobile.notes.noMatch": "لا توجد ملاحظات تطابق بحثك.",
  "mobile.notes.backlinks": "مرتبطة من",
  "mobile.notes.truncated": "تظهر هنا أحدث الملاحظات فقط.",
  "mobile.notes.cut": "هذه الملاحظة أطول من أن تُعرض كاملة.",
  "mobile.notes.error.list": "تعذّر تحميل الملاحظات.",
  "mobile.notes.error.read": "تعذّر فتح الملاحظة.",
  "mobile.notes.new": "ملاحظة جديدة",
  "mobile.notes.name": "اسم الملاحظة",
  "mobile.notes.body": "نص الملاحظة",
  "mobile.notes.linkHint": "اربط بملاحظة أخرى باستخدام [[اسم الملاحظة]].",
  "mobile.notes.graph": "مخطط",
  "mobile.notes.graphLabel": "مخطط الملاحظات المترابطة",
  "mobile.notes.fit": "عرض كل الملاحظات",
  "mobile.notes.error.save": "تعذّر حفظ الملاحظة.",
  "mobile.notes.offline": "اتصل بهذا الخادم لرؤية ملاحظاته.",
  "mobile.notes.links": "يرتبط بـ",
} as const satisfies PartialTranslation<typeof source>;
