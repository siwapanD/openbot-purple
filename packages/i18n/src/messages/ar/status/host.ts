import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/status/host";

export const messages = {
  "status.host.registered": "تم تسجيل Friday هذا للوصول عبر WebRTC.",
  "status.host.keyRotated": "تغيّر مفتاح الخادم. تبقى الأجهزة المقترنة مقترنة.",
  "status.host.identityUpdated": "تم تحديث هوية الخادم.",
  "status.host.starting": "جارٍ تشغيل مضيف WebRTC…",
  "status.host.ready": "Friday هذا جاهز لاتصالات WebRTC.",
  "status.host.readyEmailSubject": "خادم Friday الخاص بك جاهز",
  "status.host.readyEmailTitle": "خادمك جاهز",
  "status.host.readyEmailInstructions":
    "سجّل الدخول إلى Friday باستخدام عنوان البريد الإلكتروني هذا. ثم اختر {name} من قائمة خوادمك.",
  "status.host.readyEmailOpen": "الانتقال إلى Friday",
  "status.host.readyEmailHelp": "هل تحتاج إلى مساعدة؟ ردّ على هذه الرسالة.",
  "status.host.readyEmailFooter": "تلقيت هذه الرسالة لأنك طلبت خادمًا مخصصًا.",
  "status.host.signalLost": "لا يمكن للأجهزة الأخرى الوصول إلى Friday هذا الآن. سيتصل مرة أخرى.",
  "status.host.stopping": "جارٍ جعل Friday هذا خاصًا…",
  "status.host.private": "Friday هذا خاص.",
  "status.host.removed": "أُزيل Friday هذا من حسابك. انشره مرة أخرى لمشاركته.",
} as const satisfies PartialTranslation<typeof source>;
