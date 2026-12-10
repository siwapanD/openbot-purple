import type { PartialTranslation } from "../../message";
import type { messages as source } from "../en/extension";

export const messages = {
  "extension.signIn.unreachable":
    "لا يستطيع Friday الاتصال بـ {host} من هذا المتصفح. تأكد من أن الإضافة يمكنها الوصول إلى {host} في إعدادات الوصول إلى المواقع، وأنه لا يوجد جدار حماية أو VPN أو سياسة شركة تحظره. ثم حاول مرة أخرى.",
  "extension.signIn.accessOff": "Chrome يحظر Friday",
  "extension.signIn.accessOffDetail": "الوصول إلى {host} متوقف.",
  "extension.signIn.allow": "سماح",
  "extension.signIn.cannotReach": "تعذّر الوصول إلى Friday",
  "extension.signIn.tipVpn": "أوقف VPN أو الوكيل.",
  "extension.signIn.tipIt": "اطلب من فريق تقنية المعلومات السماح بـ {host}.",
  "extension.signIn.tipFirewall": "اسمح لـ Chrome في جدار الحماية.",
  "extension.signIn.connected": "تم الاتصال بـ Friday",
  "extension.home.settings": "الإعدادات",
  "extension.browser.shareTabs": "مشاركة علامات تبويب المتصفح",
  "extension.browser.shareTabsDescription":
    "اسمح للوكلاء برؤية عناوين علامات التبويب المفتوحة وعناوين الصفحات دون معاملات الاستعلام، والاستئذان قبل استخدام أي علامة تبويب.",
  "extension.signIn.withApp": "إرسال إلى تطبيقات Friday الخاصة بي",
  "extension.signIn.appDescription": "نرسل طلب تسجيل دخول إلى Friday على حاسوبك وهاتفك.",
  "extension.signIn.email": "البريد الإلكتروني",
  "extension.signIn.approveTitle": "وافق على جهازك",
  "extension.signIn.approveBody": "افتح Friday على أحد أجهزتك واختر هذا الرقم.",
  "extension.signIn.number": "الرقم {value}",
  "extension.signIn.deniedTitle": "تم رفض الطلب",
  "extension.signIn.deniedBody": "رفضه شخص ما في تطبيق Friday. لم يسجّل أحد الدخول.",
  "extension.signIn.blockedTitle": "رقم خاطئ",
  "extension.signIn.blockedBody": "اختار شخص ما رقمًا آخر في تطبيق Friday. لم يسجّل أحد الدخول.",
  "extension.signIn.expiredTitle": "انتهت صلاحية الطلب",
  "extension.signIn.expiredBody": "لم يرد أحد خلال 5 دقائق. لم يسجّل أحد الدخول.",
  "extension.signIn.rateLimited": "طلبات تسجيل دخول كثيرة جدًا. حاول مرة أخرى بعد {minutes} دقيقة.",
} as const satisfies PartialTranslation<typeof source>;
