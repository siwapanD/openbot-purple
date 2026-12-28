import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/error/update";

export const messages = {
  "error.update.unsupported": "Обновления доступны в установленных версиях для компьютера.",
  "error.update.notReady": "Обновление ещё не готово к установке.",
  "error.update.restartFailed": "Maverick не удалось перезапуститься для установки обновления.",
  "error.update.downloadStalled": "Скачивание обновления перестало отвечать. Повторите попытку.",
  "error.update.downloadStopped":
    "Загрузка обновления остановилась. Проверьте подключение к интернету и повторите попытку.",
  "error.update.installFailed":
    "Обновление установить не удалось. Выйдите из Maverick, откройте его снова и попробуйте ещё раз.",
  "error.update.notInstalled": "Последний перезапуск не установил обновление. Перезапустите, чтобы повторить попытку.",
  "error.update.notInstalledAgain":
    "Обновление снова не установилось. Перезапустите, чтобы открыть страницу загрузки, и установите Maverick оттуда.",
  "error.update.needsAdministrator":
    "Maverick не смог сам установить обновление, потому что macOS запрашивает пароль администратора для замены Maverick. Нажмите «Перезапустить» на этом компьютере, затем введите пароль.",
  "error.update.downloadFailed": "Не удалось скачать обновление. Повторите попытку.",
  "error.update.signatureNotConfirmed":
    "Maverick не удалось проверить обновление. Повторите попытку. Если ошибка повторяется, скачайте Maverick на openbot.run/download.",
  "error.update.macSignatureRejected":
    "macOS не удалось проверить подпись обновления. Скачайте Maverick с сайта openbot.run/download и установите его вручную.",
  "error.update.checkFailed": "Не удалось проверить наличие обновлений. Повторите попытку.",
  "error.update.checkStalled": "Проверка обновлений зависла. Попробуйте ещё раз.",
  "error.update.checkOffline":
    "Не удалось подключиться к службе обновлений. Проверьте подключение к интернету и повторите попытку.",
  "error.update.checkUnavailable": "Сервис обновлений не ответил. Через несколько минут Maverick попробует снова сам.",
  "error.update.checkNoRelease":
    "Опубликованных обновлений для этой платформы не найдено. Через несколько минут Maverick попробует снова сам.",
  "error.update.managedByNix": "Обновления этой копии Maverick устанавливает Nix. Обновите её через Nix.",
  "error.update.managedByHost":
    "Обновления на этом Mac устанавливает хост. Обновление остаётся готовым до запуска обслуживания хоста.",
  "error.update.siblingSession":
    "Из этого приложения всё ещё работает другой сеанс Maverick. Сначала закройте Maverick во всех других учётных записях пользователей macOS, затем установите обновление снова.",
  "error.update.siblingSessionSameAccount":
    "В этой учётной записи пользователя всё ещё работает другой процесс Maverick. Закройте его и установите обновление снова.",
  "error.update.siblingCheckFailed": "Не удалось проверить другие сеансы Maverick. Повторите попытку перед установкой.",
  "error.update.readOnlyLocation":
    "Maverick не может устанавливать обновления из этого места. Закройте Maverick. В Finder перетащите Maverick в папку «Программы» (если он уже там, перетащите его наружу и обратно). Затем откройте Maverick и установите обновление снова.",
  "error.update.appImageMissing":
    "Maverick не может установить обновление, потому что его файл AppImage был перемещён, переименован или заменён. Закройте Maverick, затем снова откройте файл AppImage.",
  "error.update.appImageReadOnly":
    "Maverick не может устанавливать обновления в папку своего файла AppImage. Закройте Maverick, переместите файл AppImage в папку внутри домашней папки, затем откройте его и снова установите обновление.",
  "error.update.remoteDisabled": "На этом компьютере обновления по команде администраторов сервера отключены.",
  "error.update.restartStarted": "Maverick уже перезапускается, чтобы установить обновление.",
  "error.update.alreadyRestarting": "Maverick уже в процессе перезапуска.",
} as const satisfies PartialTranslation<typeof source>;
