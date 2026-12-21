import type { PartialTranslation } from "../../message";
import type { messages as source } from "../en/startup";

export const messages = {
  "startup.failedTitle": "Не удалось запустить Friday",
  "startup.failedBody":
    "{message}\n\nВаши локальные данные не сброшены и не перезаписаны. Шаги восстановления описаны в руководстве по устранению неполадок.",
  "startup.damagedDataBody":
    "Данные Friday на этом компьютере повреждены, и Friday не может их открыть. Ваши локальные данные не были сброшены или перезаписаны.\n\nНе удаляйте папку данных Friday. Сделайте её копию, прежде чем пробовать снова. Если Friday не откроется после нескольких попыток, он покажет окно восстановления. Там можно экспортировать диагностику и отправить файл вместе с отчётом.",
  "startup.archiveChangedTitle": "Файлы Friday изменены",
  "startup.archiveChangedBody":
    "Другая программа изменила файл Friday app.asar. Сейчас Friday работает, но после выхода он больше не запустится.\n\nЧтобы исправить это, установите Friday заново. Ваши локальные данные сохранятся.",
  "startup.archiveChangedDownload": "Скачать Friday",
  "startup.filesDamagedBody":
    "Некоторые файлы Friday повреждены или отсутствуют.\n\nЧтобы исправить это, установите Friday заново. Ваши локальные данные сохранятся.",
  "startup.newerDataUpdatingTitle": "Обновление Friday",
  "startup.newerDataUpdatingBody":
    "Более новая версия Friday сохранила ваши данные. Friday устанавливает последнюю версию и затем откроется снова.\n\nВаши локальные данные не были сброшены или перезаписаны.",
  "startup.newerDataTitle": "Установите последнюю версию Friday",
  "startup.newerDataBody":
    "Более новая версия Friday сохранила ваши данные, и эта версия ({version}) не может их открыть. Установите последнюю версию, чтобы открыть данные.\n\nВаши локальные данные не были сброшены или перезаписаны.",
  "startup.newerDataDownload": "Скачать Friday",
  "startup.newerDataGuide": "Открыть руководство",
  "startup.newerDataQuit": "Выйти",
  "startup.newerDataLoopTitle": "Последняя версия Friday не открылась",
  "startup.newerDataLoopBody":
    "Более новая версия Friday сохранила ваши данные, и эта версия ({version}) не может их открыть. Friday {loopVersion} несколько раз подряд останавливался до открытия, поэтому он не будет установлен снова.\n\nУстановите версию новее {loopVersion}, когда она появится. Чтобы получить помощь, откройте руководство.\n\nВаши локальные данные не были сброшены или перезаписаны.",
  "startup.newerDataReleases": "Показать версии",
  "startup.windowBlockedTitle": "Friday не смог открыть окно",
  "startup.windowBlockedBody":
    "Вероятно, защитная программа на этом компьютере остановила окно Friday. Установите последнюю версию Friday и запустите его снова. Если Friday всё ещё не открывается, добавьте Friday.exe в доверенные программы в защитной программе. У интеллектуального управления приложениями в «Безопасности Windows» нет такой настройки.\n\nВаши локальные данные не были сброшены или перезаписаны.",
  "startup.windowBlockedUpdatingBody":
    "Вероятно, защитная программа на этом компьютере остановила окно Friday. Friday устанавливает последнюю версию и затем откроется снова.\n\nВаши локальные данные не были сброшены или перезаписаны.",
  "startup.recoveryWindowTitle": "Восстановление Friday",
  "startup.recoveryTitle": "Friday не открылся",
  "startup.recoveryBody": {
    one: "Friday {version} остановился до открытия {count} раз подряд. Ваши локальные данные не сброшены и не перезаписаны.",
    few: "Friday {version} остановился до открытия {count} раза подряд. Ваши локальные данные не сброшены и не перезаписаны.",
    many: "Friday {version} остановился до открытия {count} раз подряд. Ваши локальные данные не сброшены и не перезаписаны.",
    other:
      "Friday {version} остановился до открытия {count} раза подряд. Ваши локальные данные не сброшены и не перезаписаны.",
  },
  "startup.recoveryHint":
    "Попробуйте снова или установите последнюю версию, которая открывалась. Чтобы получить помощь, экспортируйте диагностику и отправьте файл вместе с отчётом.",
  "startup.recoveryHintLatest":
    "Friday не нашёл более раннюю версию, которая может открыть ваши данные. Попробуйте снова или установите последнюю версию. Чтобы получить помощь, экспортируйте диагностику и отправьте файл вместе с отчётом.",
  "startup.recoveryHintDamagedData":
    "Данные Friday на этом компьютере повреждены. Другая версия Friday тоже не сможет их открыть. Не удаляйте папку данных: откройте её и сделайте копию. Затем экспортируйте диагностику и отправьте файл вместе с отчётом.",
  "startup.recoveryRetry": "Повторить",
  "startup.recoveryPreviousVersion": "Скачать прошлую версию",
  "startup.recoveryLatestVersion": "Скачать последнюю версию",
  "startup.recoveryExportDiagnostics": "Экспорт диагностики",
  "startup.recoveryOpenDataFolder": "Открыть папку данных",
  "startup.recoveryQuit": "Выйти",
  "startup.recoveryDiagnosticsSaved": "Файл диагностики сохранён.",
  "startup.recoveryActionFailed": "Friday не удалось выполнить это действие.",
  "startup.databaseCheckTitle": "Проверка базы данных",
  "startup.databaseCheckBody":
    "Friday проверяет ваши данные перед запуском. Для большой базы данных это может занять несколько минут.",
} as const satisfies PartialTranslation<typeof source>;
