import type { PartialTranslation } from "../../message";
import type { messages as source } from "../en/startup";

export const messages = {
  "startup.failedTitle": "تعذّر بدء تشغيل Maverick",
  "startup.failedBody":
    "{message}\n\nلم تُعَد تعيين بياناتك المحلية ولم يُكتب فوقها. راجع دليل استكشاف الأخطاء وإصلاحها لمعرفة خطوات الاسترداد.",
  "startup.damagedDataBody":
    "بيانات Maverick على هذا الكمبيوتر تالفة، ولا يستطيع Maverick فتحها. لم تتم إعادة تعيين بياناتك المحلية أو الكتابة فوقها.\n\nلا تحذف مجلد بيانات Maverick. أنشئ نسخة منه قبل أن تعيد المحاولة. إذا لم يُفتح Maverick بعد عدة محاولات، فسيعرض نافذة الاسترداد. هناك يمكنك تصدير بيانات التشخيص وإرسال الملف مع بلاغك.",
  "startup.archiveChangedTitle": "تم تغيير ملفات Maverick",
  "startup.archiveChangedBody":
    "غيّر برنامج آخر ملف Maverick المسمى app.asar. يعمل Maverick الآن، لكنه لن يفتح بعد إنهائه.\n\nلإصلاح Maverick، ثبّته من جديد. تبقى بياناتك المحلية.",
  "startup.archiveChangedDownload": "تنزيل Maverick",
  "startup.filesDamagedBody":
    "بعض ملفات Maverick تالفة أو مفقودة.\n\nلإصلاح Maverick، ثبّته من جديد. تبقى بياناتك المحلية.",
  "startup.newerDataUpdatingTitle": "جارٍ تحديث Maverick",
  "startup.newerDataUpdatingBody":
    "حفظ إصدار أحدث من Maverick بياناتك. يثبّت Maverick أحدث إصدار ثم يفتح مرة أخرى.\n\nلم تتم إعادة تعيين بياناتك المحلية أو الكتابة فوقها.",
  "startup.newerDataTitle": "ثبّت أحدث إصدار من Maverick",
  "startup.newerDataBody":
    "حفظ إصدار أحدث من Maverick بياناتك، ولا يستطيع هذا الإصدار ({version}) فتحها. ثبّت أحدث إصدار لفتح بياناتك.\n\nلم تتم إعادة تعيين بياناتك المحلية أو الكتابة فوقها.",
  "startup.newerDataDownload": "تنزيل Maverick",
  "startup.newerDataGuide": "فتح الدليل",
  "startup.newerDataQuit": "إنهاء",
  "startup.newerDataLoopTitle": "لم يُفتح أحدث إصدار من Maverick",
  "startup.newerDataLoopBody":
    "حفظ إصدار أحدث من Maverick بياناتك، ولا يستطيع هذا الإصدار ({version}) فتحها. توقف Maverick {loopVersion} قبل أن يُفتح عدة مرات متتالية، لذلك لن يُثبَّت مرة أخرى.\n\nثبّت إصدارًا أحدث من {loopVersion} عندما يتوفر. للحصول على المساعدة، افتح الدليل.\n\nلم تتم إعادة تعيين بياناتك المحلية أو الكتابة فوقها.",
  "startup.newerDataReleases": "عرض الإصدارات",
  "startup.windowBlockedTitle": "تعذّر على Maverick فتح نافذته",
  "startup.windowBlockedBody":
    "من المحتمل أن برنامج الحماية على هذا الكمبيوتر أوقف نافذة Maverick. ثبّت أحدث إصدار من Maverick، ثم شغّله مرة أخرى. إذا لم يفتح Maverick بعد ذلك، فأضف Maverick.exe كتطبيق موثوق في برنامج الحماية. لا يحتوي التحكم الذكي في التطبيقات في أمان Windows على إعداد لذلك.\n\nلم تتم إعادة تعيين بياناتك المحلية أو الكتابة فوقها.",
  "startup.windowBlockedUpdatingBody":
    "من المحتمل أن برنامج الحماية على هذا الكمبيوتر أوقف نافذة Maverick. يثبّت Maverick أحدث إصدار ثم يفتح مرة أخرى.\n\nلم تتم إعادة تعيين بياناتك المحلية أو الكتابة فوقها.",
  "startup.recoveryWindowTitle": "استرداد Maverick",
  "startup.recoveryTitle": "لم يُفتح Maverick",
  "startup.recoveryBody": {
    zero: "توقف Maverick {version} قبل أن يُفتح {count} مرة متتالية. لم تتم إعادة تعيين بياناتك المحلية أو الكتابة فوقها.",
    one: "توقف Maverick {version} قبل أن يُفتح مرة واحدة ({count}). لم تتم إعادة تعيين بياناتك المحلية أو الكتابة فوقها.",
    two: "توقف Maverick {version} قبل أن يُفتح مرتين متتاليتين ({count}). لم تتم إعادة تعيين بياناتك المحلية أو الكتابة فوقها.",
    few: "توقف Maverick {version} قبل أن يُفتح {count} مرات متتالية. لم تتم إعادة تعيين بياناتك المحلية أو الكتابة فوقها.",
    many: "توقف Maverick {version} قبل أن يُفتح {count} مرة متتالية. لم تتم إعادة تعيين بياناتك المحلية أو الكتابة فوقها.",
    other:
      "توقف Maverick {version} قبل أن يُفتح {count} مرة متتالية. لم تتم إعادة تعيين بياناتك المحلية أو الكتابة فوقها.",
  },
  "startup.recoveryHint":
    "أعد المحاولة، أو ثبّت آخر إصدار فُتح. للحصول على المساعدة، صدّر بيانات التشخيص وأرسل الملف مع بلاغك.",
  "startup.recoveryHintLatest":
    "لم يجد Maverick إصدارًا سابقًا يستطيع فتح بياناتك. أعد المحاولة، أو ثبّت أحدث إصدار. للحصول على المساعدة، صدّر بيانات التشخيص وأرسل الملف مع بلاغك.",
  "startup.recoveryHintDamagedData":
    "بيانات Maverick على هذا الكمبيوتر تالفة. لا يستطيع إصدار آخر من Maverick فتحها. لا تحذف مجلد البيانات: افتحه وأنشئ نسخة منه. ثم صدّر بيانات التشخيص وأرسل الملف مع بلاغك.",
  "startup.recoveryRetry": "إعادة المحاولة",
  "startup.recoveryPreviousVersion": "تنزيل الإصدار السابق",
  "startup.recoveryLatestVersion": "تنزيل أحدث إصدار",
  "startup.recoveryExportDiagnostics": "تصدير التشخيص",
  "startup.recoveryOpenDataFolder": "فتح مجلد البيانات",
  "startup.recoveryQuit": "إنهاء",
  "startup.recoveryDiagnosticsSaved": "تم حفظ ملف التشخيص.",
  "startup.recoveryActionFailed": "تعذّر على Maverick تنفيذ هذا الإجراء.",
  "startup.databaseCheckTitle": "جارٍ فحص قاعدة البيانات",
  "startup.databaseCheckBody": "يفحص Maverick بياناتك قبل أن يفتح. مع قاعدة بيانات كبيرة، قد يستغرق ذلك بضع دقائق.",
} as const satisfies PartialTranslation<typeof source>;
