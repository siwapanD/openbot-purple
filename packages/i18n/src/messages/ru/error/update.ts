import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/error/update";

export const messages = {
  "error.update.unsupported": "Обновления доступны в установленных сборках для компьютера.",
  "error.update.notReady": "Обновление не готово к установке.",
  "error.update.restartFailed": "Friday не смог перезапуститься для установки обновления.",
  "error.update.downloadStalled": "Загрузка обновления перестала отвечать. Повторите попытку.",
  "error.update.downloadStopped":
    "Загрузка обновления остановилась. Проверьте подключение к интернету и повторите попытку.",
  "error.update.installFailed":
    "Не удалось установить обновление. Закройте и снова откройте Friday, затем повторите попытку.",
  "error.update.notInstalled": "Последний перезапуск не установил обновление. Перезапустите, чтобы повторить попытку.",
  "error.update.notInstalledAgain":
    "Обновление снова не установилось. Перезапустите, чтобы открыть страницу загрузки, и установите Friday оттуда.",
  "error.update.needsAdministrator":
    "Friday не смог сам установить обновление, потому что macOS запрашивает пароль администратора для замены Friday. Нажмите «Перезапустить» на этом компьютере, затем введите пароль.",
  "error.update.downloadFailed": "Не удалось загрузить обновление. Повторите попытку.",
  "error.update.signatureNotConfirmed":
    "Friday не удалось проверить обновление. Повторите попытку. Если ошибка повторяется, скачайте Friday на openbot.run/download.",
  "error.update.checkFailed": "Не удалось проверить обновления. Повторите попытку.",
  "error.update.checkStalled": "Проверка обновлений перестала отвечать. Повторите попытку.",
  "error.update.checkOffline":
    "Не удалось связаться со службой обновлений. Проверьте подключение к интернету и повторите попытку.",
  "error.update.checkUnavailable": "Служба обновлений не ответила. Friday сам повторит попытку через несколько минут.",
  "error.update.checkNoRelease":
    "Для этой платформы не найдено опубликованных обновлений. Friday сам повторит попытку через несколько минут.",
  "error.update.managedByNix": "Обновления этой копии Friday устанавливает Nix. Обновите её через Nix.",
  "error.update.managedByHost":
    "Обновления на этом Mac устанавливает хост. Обновление остаётся готовым до начала обслуживания хоста.",
  "error.update.siblingSession":
    "Из этого приложения всё ещё запущена другая сессия Friday. Сначала закройте Friday во всех других учётных записях macOS, затем установите обновление снова.",
  "error.update.siblingSessionSameAccount":
    "В этой учётной записи всё ещё работает другой процесс Friday. Завершите его, затем установите обновление снова.",
  "error.update.siblingCheckFailed": "Не удалось проверить другие сессии Friday. Повторите попытку перед установкой.",
  "error.update.readOnlyLocation":
    "Friday не может устанавливать обновления из этого места. Закройте Friday. В Finder перетащите Friday в папку «Программы» (если он уже там, перетащите его наружу и обратно). Затем откройте Friday и установите обновление снова.",
  "error.update.appImageMissing":
    "Friday не может установить обновление, потому что его файл AppImage был перемещён, переименован или заменён. Закройте Friday, затем снова откройте файл AppImage.",
  "error.update.appImageReadOnly":
    "Friday не может устанавливать обновления в папку своего файла AppImage. Закройте Friday, переместите файл AppImage в папку внутри домашней папки, затем откройте его и снова установите обновление.",
  "error.update.remoteDisabled": "Обновления от администраторов сервера отключены на этом компьютере.",
  "error.update.restartStarted": "Friday уже перезапускается для установки обновления.",
  "error.update.alreadyRestarting": "Friday уже перезапускается.",
} as const satisfies PartialTranslation<typeof source>;
