import type { PartialTranslation } from "../../message";
import type { messages as source } from "../en/startup";

export const messages = {
  "startup.failedTitle": "Не удалось запустить Maverick",
  "startup.failedBody":
    "{message}\n\nВаши локальные данные не сброшены и не перезаписаны. Шаги восстановления описаны в руководстве по устранению неполадок.",
  "startup.damagedDataBody":
    "Данные Maverick на этом компьютере повреждены, и Maverick не может их открыть. Ваши локальные данные не были сброшены или перезаписаны.\n\nНе удаляйте папку данных Maverick. Сделайте её копию, прежде чем пробовать снова. Если Maverick не откроется после нескольких попыток, он покажет окно восстановления. Там можно экспортировать диагностику и отправить файл вместе с отчётом.",
  "startup.archiveChangedTitle": "Файлы Maverick изменены",
  "startup.archiveChangedBody":
    "Другая программа изменила файл Maverick app.asar. Сейчас Maverick работает, но после выхода он больше не запустится.\n\nЧтобы исправить это, установите Maverick заново. Ваши локальные данные сохранятся.",
  "startup.archiveChangedDownload": "Скачать Maverick",
  "startup.filesDamagedBody":
    "Некоторые файлы Maverick повреждены или отсутствуют.\n\nЧтобы исправить это, установите Maverick заново. Ваши локальные данные сохранятся.",
  "startup.newerDataUpdatingTitle": "Обновление Maverick",
  "startup.newerDataUpdatingBody":
    "Более новая версия Maverick сохранила ваши данные. Maverick устанавливает последнюю версию и затем откроется снова.\n\nВаши локальные данные не были сброшены или перезаписаны.",
  "startup.newerDataTitle": "Установите последнюю версию Maverick",
  "startup.newerDataBody":
    "Более новая версия Maverick сохранила ваши данные, и эта версия ({version}) не может их открыть. Установите последнюю версию, чтобы открыть данные.\n\nВаши локальные данные не были сброшены или перезаписаны.",
  "startup.newerDataDownload": "Скачать Maverick",
  "startup.newerDataGuide": "Открыть руководство",
  "startup.newerDataQuit": "Выйти",
  "startup.newerDataLoopTitle": "Последняя версия Maverick не открылась",
  "startup.newerDataLoopBody":
    "Более новая версия Maverick сохранила ваши данные, и эта версия ({version}) не может их открыть. Maverick {loopVersion} несколько раз подряд останавливался до открытия, поэтому он не будет установлен снова.\n\nУстановите версию новее {loopVersion}, когда она появится. Чтобы получить помощь, откройте руководство.\n\nВаши локальные данные не были сброшены или перезаписаны.",
  "startup.newerDataReleases": "Показать версии",
  "startup.windowBlockedTitle": "Maverick не смог открыть окно",
  "startup.windowBlockedBody":
    "Вероятно, защитная программа на этом компьютере остановила окно Maverick. Установите последнюю версию Maverick и запустите его снова. Если Maverick всё ещё не открывается, добавьте Maverick.exe в доверенные программы в защитной программе. У интеллектуального управления приложениями в «Безопасности Windows» нет такой настройки.\n\nВаши локальные данные не были сброшены или перезаписаны.",
  "startup.windowBlockedUpdatingBody":
    "Вероятно, защитная программа на этом компьютере остановила окно Maverick. Maverick устанавливает последнюю версию и затем откроется снова.\n\nВаши локальные данные не были сброшены или перезаписаны.",
  "startup.recoveryWindowTitle": "Восстановление Maverick",
  "startup.recoveryTitle": "Maverick не открылся",
  "startup.recoveryBody": {
    one: "Maverick {version} остановился до открытия {count} раз подряд. Ваши локальные данные не сброшены и не перезаписаны.",
    few: "Maverick {version} остановился до открытия {count} раза подряд. Ваши локальные данные не сброшены и не перезаписаны.",
    many: "Maverick {version} остановился до открытия {count} раз подряд. Ваши локальные данные не сброшены и не перезаписаны.",
    other:
      "Maverick {version} остановился до открытия {count} раза подряд. Ваши локальные данные не сброшены и не перезаписаны.",
  },
  "startup.recoveryHint":
    "Попробуйте снова или установите последнюю версию, которая открывалась. Чтобы получить помощь, экспортируйте диагностику и отправьте файл вместе с отчётом.",
  "startup.recoveryHintLatest":
    "Maverick не нашёл более раннюю версию, которая может открыть ваши данные. Попробуйте снова или установите последнюю версию. Чтобы получить помощь, экспортируйте диагностику и отправьте файл вместе с отчётом.",
  "startup.recoveryHintDamagedData":
    "Данные Maverick на этом компьютере повреждены. Другая версия Maverick тоже не сможет их открыть. Не удаляйте папку данных: откройте её и сделайте копию. Затем экспортируйте диагностику и отправьте файл вместе с отчётом.",
  "startup.recoveryRetry": "Повторить",
  "startup.recoveryPreviousVersion": "Скачать прошлую версию",
  "startup.recoveryLatestVersion": "Скачать последнюю версию",
  "startup.recoveryExportDiagnostics": "Экспорт диагностики",
  "startup.recoveryOpenDataFolder": "Открыть папку данных",
  "startup.recoveryQuit": "Выйти",
  "startup.recoveryDiagnosticsSaved": "Файл диагностики сохранён.",
  "startup.recoveryActionFailed": "Maverick не удалось выполнить это действие.",
  "startup.databaseCheckTitle": "Проверка базы данных",
  "startup.databaseCheckBody":
    "Maverick проверяет ваши данные перед запуском. Для большой базы данных это может занять несколько минут.",
} as const satisfies PartialTranslation<typeof source>;
